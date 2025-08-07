import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { insertFieldPlotSchema, type FieldPlot, type Property } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formSchema = insertFieldPlotSchema.extend({
  name: z.string().min(1, "Nome é obrigatório"),
  propertyId: z.string().min(1, "Propriedade é obrigatória"),
  area: z.union([z.string(), z.number()]).transform((val) => {
    if (typeof val === "string") return val;
    return val.toString();
  }),
});

type FormData = z.infer<typeof formSchema>;

interface FieldPlotFormProps {
  open: boolean;
  onClose: () => void;
  fieldPlot?: FieldPlot | null;
}

export function FieldPlotForm({ open, onClose, fieldPlot }: FieldPlotFormProps) {
  const queryClient = useQueryClient();

  const { data: properties = [] } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      propertyId: "",
      area: "",
      soilType: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (fieldPlot) {
      form.reset({
        name: fieldPlot.name,
        propertyId: fieldPlot.propertyId,
        area: fieldPlot.area,
        soilType: fieldPlot.soilType || "",
        notes: fieldPlot.notes || "",
      });
    } else {
      form.reset({
        name: "",
        propertyId: "",
        area: "",
        soilType: "",
        notes: "",
      });
    }
  }, [fieldPlot, form]);

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch("/api/field-plots", {
        method: "POST",
        headers,
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Talhão criado com sucesso!" });
      queryClient.invalidateQueries({ queryKey: ["/api/field-plots"] });
      onClose();
    },
    onError: () => {
      toast({ title: "Erro ao criar talhão", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/field-plots/${fieldPlot?.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Talhão atualizado com sucesso!" });
      queryClient.invalidateQueries({ queryKey: ["/api/field-plots"] });
      onClose();
    },
    onError: () => {
      toast({ title: "Erro ao atualizar talhão", variant: "destructive" });
    },
  });

  const handleSubmit = (data: FormData) => {
    if (fieldPlot) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {fieldPlot ? "Editar Talhão" : "Novo Talhão"}
          </DialogTitle>
          <DialogDescription>
            {fieldPlot ? "Edite as informações do talhão" : "Adicione um novo talhão ao sistema"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="propertyId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Propriedade*</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a propriedade" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {properties.map((property) => (
                        <SelectItem key={property.id} value={property.id}>
                          {property.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Talhão*</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Talhão A, Área Norte, etc..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="area"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Área (hectares)*</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.01"
                        placeholder="Ex: 10.5" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="soilType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Solo</FormLabel>
                    <FormControl>
                      <Input 
                      placeholder="Ex: Argiloso, Arenoso..." 
                      {...field} 
                      value={field.value || ""} 
                    />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observações</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Observações sobre o talhão..."
                      rows={3}
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                style={{ 
                  backgroundColor: '#228B22', 
                  color: 'white',
                  border: 'none'
                }}
                className="hover:opacity-90"
                onClick={(e) => {
                  const formData = form.getValues();
                  if (formData.name && formData.propertyId && formData.area) {
                    handleSubmit(formData);
                  }
                }}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Salvando..."
                  : fieldPlot
                    ? "Atualizar"
                    : "Criar"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}