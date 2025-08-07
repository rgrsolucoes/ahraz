import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { Property } from "@shared/schema";

const propertySchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  type: z.enum(["fazenda", "sitio", "chacara"], {
    required_error: "Tipo é obrigatório",
  }),
  size: z.union([z.string(), z.number()]).transform((val) => {
    if (typeof val === 'string' && val) return parseFloat(val);
    if (typeof val === 'number') return val;
    return 0; // Default to 0 instead of undefined
  }),
  latitude: z.union([z.string(), z.number()]).optional().transform((val) => {
    if (typeof val === 'string' && val) return parseFloat(val);
    if (typeof val === 'number') return val;
    return undefined;
  }),
  longitude: z.union([z.string(), z.number()]).optional().transform((val) => {
    if (typeof val === 'string' && val) return parseFloat(val);
    if (typeof val === 'number') return val;
    return undefined;
  }),
});

type PropertyFormValues = z.infer<typeof propertySchema>;

interface PropertyFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  property?: Property | null;
}

export default function PropertyFormModal({
  open,
  onOpenChange,
  property,
}: PropertyFormModalProps) {
  const { toast } = useToast();

  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      name: "",
      type: "fazenda",
      size: 0,
      latitude: undefined,
      longitude: undefined,
    },
  });

  // Reset form with property data when property changes
  useEffect(() => {
    if (property) {
      form.reset({
        name: property.name || "",
        type: property.type as "fazenda" | "sitio" | "chacara" || "fazenda",
        size: property.size ? parseFloat(property.size) : 0,
        latitude: property.latitude ? parseFloat(property.latitude) : undefined,
        longitude: property.longitude ? parseFloat(property.longitude) : undefined,
      });
    } else {
      form.reset({
        name: "",
        type: "fazenda",
        size: 0,
        latitude: undefined,
        longitude: undefined,
      });
    }
  }, [property, form]);

  const createMutation = useMutation({
    mutationFn: async (data: PropertyFormValues) => {
      // Ensure size is never null or undefined for creation
      const createData = {
        ...data,
        size: data.size || 0, // Default to 0 if no size provided
      };
      
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch("/api/properties", {
        method: "POST",
        headers,
        body: JSON.stringify(createData),
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      toast({
        title: "Sucesso",
        description: "Propriedade criada com sucesso",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao criar propriedade",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: PropertyFormValues) => {
      // Ensure size is never null or undefined for updates
      const updateData = {
        ...data,
        size: data.size || 0, // Default to 0 if no size provided
      };
      
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/properties/${property?.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(updateData),
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      toast({
        title: "Sucesso",
        description: "Propriedade atualizada com sucesso",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao atualizar propriedade",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PropertyFormValues) => {
    if (property) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {property ? "Editar Propriedade" : "Nova Propriedade"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome da propriedade" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="fazenda">Fazenda</SelectItem>
                      <SelectItem value="sitio">Sítio</SelectItem>
                      <SelectItem value="chacara">Chácara</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="size"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tamanho (hectares)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="25.5" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="latitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Latitude (opcional)</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" placeholder="-23.5505" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="longitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Longitude (opcional)</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" placeholder="-46.6333" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-green-600 hover:bg-green-700"
                disabled={isSubmitting}
                onClick={(e) => {
                  const formData = form.getValues();
                  if (formData.name && formData.type) {
                    onSubmit(formData);
                  }
                }}
              >
                {isSubmitting
                  ? property
                    ? "Atualizando..."
                    : "Criando..."
                  : property
                  ? "Atualizar"
                  : "Criar"
                }
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
