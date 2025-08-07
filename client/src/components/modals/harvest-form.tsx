import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { insertHarvestSchema, type Harvest } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formSchema = insertHarvestSchema.extend({
  name: z.string().min(1, "Nome é obrigatório"),
  startDate: z.string().min(1, "Data de início é obrigatória"),
  endDate: z.string().min(1, "Data de fim é obrigatória"),
  status: z.string().min(1, "Status é obrigatório"),
});

type FormData = z.infer<typeof formSchema>;

interface HarvestFormProps {
  open: boolean;
  onClose: () => void;
  harvest?: Harvest | null;
}

export function HarvestForm({ open, onClose, harvest }: HarvestFormProps) {
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      startDate: "",
      endDate: "",
      status: "planejada",
      notes: "",
    },
  });

  useEffect(() => {
    if (harvest) {
      form.reset({
        name: harvest.name,
        startDate: new Date(harvest.startDate).toISOString().split('T')[0],
        endDate: new Date(harvest.endDate).toISOString().split('T')[0],
        status: harvest.status,
        notes: harvest.notes || "",
      });
    } else {
      form.reset({
        name: "",
        startDate: "",
        endDate: "",
        status: "planejada",
        notes: "",
      });
    }
  }, [harvest, form]);

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const formattedData = {
        ...data,
        startDate: new Date(data.startDate).toISOString(),
        endDate: new Date(data.endDate).toISOString(),
      };
      
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch("/api/harvests", {
        method: "POST",
        headers,
        body: JSON.stringify(formattedData),
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Safra criada com sucesso!" });
      queryClient.invalidateQueries({ queryKey: ["/api/harvests"] });
      onClose();
    },
    onError: () => {
      toast({ title: "Erro ao criar safra", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const formattedData = {
        ...data,
        startDate: new Date(data.startDate).toISOString(),
        endDate: new Date(data.endDate).toISOString(),
      };
      
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/harvests/${harvest?.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(formattedData),
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Safra atualizada com sucesso!" });
      queryClient.invalidateQueries({ queryKey: ["/api/harvests"] });
      onClose();
    },
    onError: () => {
      toast({ title: "Erro ao atualizar safra", variant: "destructive" });
    },
  });

  const handleSubmit = (data: FormData) => {
    if (harvest) {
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
            {harvest ? "Editar Safra" : "Nova Safra"}
          </DialogTitle>
          <DialogDescription>
            {harvest ? "Edite as informações da safra" : "Adicione uma nova safra ao sistema"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome da Safra*</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Safra 2024/2025, Verão 2024..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Início*</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Fim*</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status*</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="planejada">Planejada</SelectItem>
                      <SelectItem value="ativa">Ativa</SelectItem>
                      <SelectItem value="finalizada">Finalizada</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observações</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Observações sobre a safra..."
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
                  if (formData.name && formData.startDate && formData.endDate && formData.status) {
                    handleSubmit(formData);
                  }
                }}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Salvando..."
                  : harvest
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