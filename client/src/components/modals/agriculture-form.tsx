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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { AgricultureActivity, Property } from "@shared/schema";

const activitySchema = z.object({
  propertyId: z.string().min(1, "Propriedade é obrigatória"),
  type: z.enum(["plantio", "cultivo", "colheita", "irrigacao", "aplicacao"], {
    required_error: "Tipo de atividade é obrigatório",
  }),
  crop: z.string().min(1, "Tipo da cultura é obrigatório"),
  quantity: z.union([z.string(), z.number()]).transform((val) => {
    if (typeof val === 'string' && val) return val;
    if (typeof val === 'number') return val.toString();
    return "0";
  }),
  unit: z.string().optional(),
  date: z.string().min(1, "Data é obrigatória"),
  notes: z.string().optional(),
});

type ActivityFormValues = z.infer<typeof activitySchema>;

interface AgricultureFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activity?: AgricultureActivity | null;
  properties: Property[];
}

export default function AgricultureFormModal({
  open,
  onOpenChange,
  activity,
  properties,
}: AgricultureFormModalProps) {
  const { toast } = useToast();

  const form = useForm<ActivityFormValues>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      propertyId: "",
      type: "plantio",
      crop: "",
      quantity: "0",
      unit: "",
      date: "",
      notes: "",
    },
  });

  // Reset form with activity data when activity changes
  useEffect(() => {
    if (activity) {
      form.reset({
        propertyId: activity.propertyId || "",
        type: activity.type as any || "plantio",
        crop: activity.crop || "",
        quantity: activity.quantity || "0",
        unit: activity.unit || "",
        date: activity.date ? new Date(activity.date).toISOString().split('T')[0] : "",
        notes: activity.notes || "",
      });
    } else {
      form.reset({
        propertyId: "",
        type: "plantio",
        crop: "",
        quantity: "0",
        unit: "",
        date: "",
        notes: "",
      });
    }
  }, [activity, form]);

  const createMutation = useMutation({
    mutationFn: async (data: ActivityFormValues) => {
      const createData = {
        ...data,
        date: new Date(data.date).toISOString(),
      };
      await apiRequest("POST", "/api/agriculture", createData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/agriculture"] });
      toast({
        title: "Sucesso",
        description: "Atividade agrícola criada com sucesso",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao criar atividade agrícola",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: ActivityFormValues) => {
      const updateData = {
        ...data,
        date: new Date(data.date).toISOString(),
      };
      await apiRequest("PUT", `/api/agriculture/${activity?.id}`, updateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/agriculture"] });
      toast({
        title: "Sucesso",
        description: "Atividade agrícola atualizada com sucesso",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao atualizar atividade agrícola",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ActivityFormValues) => {
    if (activity) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {activity ? "Editar Atividade Agrícola" : "Nova Atividade Agrícola"}
          </DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="propertyId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Propriedade</FormLabel>
                    <FormControl>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a propriedade" />
                        </SelectTrigger>
                        <SelectContent>
                          {properties.map((property) => (
                            <SelectItem key={property.id} value={property.id}>
                              {property.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                    <FormLabel>Tipo de Atividade</FormLabel>
                    <FormControl>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="plantio">Plantio</SelectItem>
                          <SelectItem value="cultivo">Cultivo</SelectItem>
                          <SelectItem value="colheita">Colheita</SelectItem>
                          <SelectItem value="irrigacao">Irrigação</SelectItem>
                          <SelectItem value="aplicacao">Aplicação</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="crop"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo da Cultura</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ex: Milho, Soja, Café..." />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantidade</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unidade</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ex: kg, ton, litros..." />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observações (opcional)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      placeholder="Detalhes sobre a atividade..."
                      className="resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Salvando..."
                  : activity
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