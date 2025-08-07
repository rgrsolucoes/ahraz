import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { insertCropVarietySchema, type CropVariety, type CropType } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formSchema = insertCropVarietySchema.extend({
  name: z.string().min(1, "Nome é obrigatório"),
  cropTypeId: z.string().min(1, "Tipo de cultura é obrigatório"),
  cycleTime: z.union([z.string(), z.number()]).optional().transform((val) => {
    if (val === undefined || val === null || val === "") return undefined;
    return typeof val === "string" ? parseInt(val) : val;
  }),
});

type FormData = z.infer<typeof formSchema>;

interface CropVarietyFormProps {
  open: boolean;
  onClose: () => void;
  cropVariety?: CropVariety | null;
}

export function CropVarietyForm({ open, onClose, cropVariety }: CropVarietyFormProps) {
  const queryClient = useQueryClient();

  const { data: cropTypes = [] } = useQuery<CropType[]>({
    queryKey: ["/api/crop-types"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      cropTypeId: "",
      cycleTime: undefined,
    },
  });

  useEffect(() => {
    if (cropVariety) {
      form.reset({
        name: cropVariety.name,
        description: cropVariety.description || "",
        cropTypeId: cropVariety.cropTypeId,
        cycleTime: cropVariety.cycleTime || undefined,
      });
    } else {
      form.reset({
        name: "",
        description: "",
        cropTypeId: "",
        cycleTime: undefined,
      });
    }
  }, [cropVariety, form]);

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch("/api/crop-varieties", {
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
      toast({ title: "Variedade criada com sucesso!" });
      queryClient.invalidateQueries({ queryKey: ["/api/crop-varieties"] });
      onClose();
    },
    onError: () => {
      toast({ title: "Erro ao criar variedade", variant: "destructive" });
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
      
      const response = await fetch(`/api/crop-varieties/${cropVariety?.id}`, {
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
      toast({ title: "Variedade atualizada com sucesso!" });
      queryClient.invalidateQueries({ queryKey: ["/api/crop-varieties"] });
      onClose();
    },
    onError: () => {
      toast({ title: "Erro ao atualizar variedade", variant: "destructive" });
    },
  });

  const handleSubmit = (data: FormData) => {
    if (cropVariety) {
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
            {cropVariety ? "Editar Variedade" : "Nova Variedade"}
          </DialogTitle>
          <DialogDescription>
            {cropVariety ? "Edite as informações da variedade" : "Adicione uma nova variedade ao sistema"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="cropTypeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Cultura*</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo de cultura" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {cropTypes.map((cropType) => (
                        <SelectItem key={cropType.id} value={cropType.id}>
                          {cropType.name}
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
                  <FormLabel>Nome da Variedade*</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: BRS 1001, DKB 240, etc..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="cycleTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ciclo (dias)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="Ex: 120 dias" 
                      {...field} 
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Características da variedade..."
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
                  if (formData.name && formData.name.trim() !== "" && formData.cropTypeId) {
                    handleSubmit(formData);
                  }
                }}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Salvando..."
                  : cropVariety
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