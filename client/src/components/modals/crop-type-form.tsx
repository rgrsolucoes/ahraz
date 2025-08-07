import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { insertCropTypeSchema, type CropType } from "@shared/schema";

import { toast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const formSchema = insertCropTypeSchema.extend({
  name: z.string().min(1, "Nome é obrigatório"),
});

type FormData = z.infer<typeof formSchema>;

interface CropTypeFormProps {
  open: boolean;
  onClose: () => void;
  cropType?: CropType | null;
}

export function CropTypeForm({ open, onClose, cropType }: CropTypeFormProps) {
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  useEffect(() => {
    if (cropType) {
      form.reset({
        name: cropType.name,
        description: cropType.description || "",
      });
    } else {
      form.reset({
        name: "",
        description: "",
      });
    }
  }, [cropType, form]);

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      console.log("Sending crop type data:", data);
      
      const token = localStorage.getItem('auth_token');
      console.log("Token found:", token ? `${token.substring(0, 20)}...` : "NO TOKEN");
      
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      } else {
        console.error("No auth token found in localStorage");
        throw new Error("Usuário não autenticado. Faça login novamente.");
      }
      
      console.log("Request headers:", headers);
      
      const response = await fetch("/api/crop-types", {
        method: "POST",
        headers,
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      console.log("Response status:", response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        throw new Error(`${response.status}: ${errorText}`);
      }
      
      return response.json();
    },
    onSuccess: (result) => {
      console.log("Crop type created successfully:", result);
      toast({ title: "Tipo de cultura criado com sucesso!" });
      queryClient.invalidateQueries({ queryKey: ["/api/crop-types"] });
      onClose();
    },
    onError: (error) => {
      console.error("Error creating crop type:", error);
      toast({ 
        title: "Erro ao criar tipo de cultura", 
        description: error.message || "Erro desconhecido",
        variant: "destructive" 
      });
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
      
      const response = await fetch(`/api/crop-types/${cropType?.id}`, {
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
      toast({ title: "Tipo de cultura atualizado com sucesso!" });
      queryClient.invalidateQueries({ queryKey: ["/api/crop-types"] });
      onClose();
    },
    onError: (error) => {
      console.error("Error updating crop type:", error);
      toast({ 
        title: "Erro ao atualizar tipo de cultura", 
        description: error.message || "Erro desconhecido",
        variant: "destructive" 
      });
    },
  });

  const handleSubmit = (data: FormData) => {
    console.log("=== CROP TYPE FORM SUBMITTED ===");
    console.log("Form submitted with data:", data);
    console.log("Form errors:", form.formState.errors);
    console.log("Form valid:", form.formState.isValid);
    console.log("cropType exists:", !!cropType);
    
    if (cropType) {
      console.log("Calling updateMutation.mutate");
      updateMutation.mutate(data);
    } else {
      console.log("Calling createMutation.mutate");
      createMutation.mutate(data);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {cropType ? "Editar Tipo de Cultura" : "Novo Tipo de Cultura"}
          </DialogTitle>
          <DialogDescription>
            {cropType ? "Edite as informações do tipo de cultura" : "Adicione um novo tipo de cultura ao sistema"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome*</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Milho, Soja, Trigo..." {...field} />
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
                      placeholder="Descrição opcional do tipo de cultura..."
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
                  console.log("=== BUTTON CLICKED ===");
                  console.log("Form state:", form.formState);
                  console.log("Form values:", form.getValues());
                  
                  // Force form submission if not happening automatically
                  const formData = form.getValues();
                  if (formData.name && formData.name.trim() !== "") {
                    console.log("Manually triggering handleSubmit");
                    handleSubmit(formData);
                  } else {
                    console.log("Form validation failed - name is required");
                  }
                }}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Salvando..."
                  : cropType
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