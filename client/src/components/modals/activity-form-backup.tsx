import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { AgricultureActivity, Property, FieldPlot, Harvest, Employee, CropType } from "@shared/schema";

const activitySchema = z.object({
  propertyId: z.string().min(1, "Propriedade é obrigatória"),
  fieldPlotId: z.string().optional(),
  harvestId: z.string().optional(),
  employeeId: z.string().optional(),
  type: z.enum(["plantio", "cultivo", "colheita", "irrigacao", "aplicacao"], {
    required_error: "Tipo é obrigatório",
  }),
  cropTypeId: z.string().min(1, "Tipo de cultura é obrigatório"),
  crop: z.string().optional(), // kept for backward compatibility
  date: z.string().min(1, "Data é obrigatória"),
  hoursWorked: z.string().optional().transform((val) => val && val !== "" ? parseFloat(val) : undefined),
  quantity: z.string().optional().transform((val) => val && val !== "" ? parseFloat(val) : undefined),
  unit: z.string().optional(),
  equipmentUsed: z.string().optional(),
  inputsUsed: z.string().optional(),
  cost: z.string().optional().transform((val) => val && val !== "" ? parseFloat(val) : undefined),
  notes: z.string().optional(),
});

type ActivityFormValues = z.infer<typeof activitySchema>;

interface ActivityFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activity?: AgricultureActivity | null;
}

export default function ActivityFormModal({
  open,
  onOpenChange,
  activity,
}: ActivityFormModalProps) {
  const { toast } = useToast();

  const { data: properties } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const { data: fieldPlots } = useQuery<FieldPlot[]>({
    queryKey: ["/api/field-plots"],
  });

  const { data: harvests } = useQuery<Harvest[]>({
    queryKey: ["/api/harvests"],
  });

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: cropTypes } = useQuery<CropType[]>({
    queryKey: ["/api/crop-types"],
  });

  const form = useForm<ActivityFormValues>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      propertyId: activity?.propertyId || "",
      fieldPlotId: activity?.fieldPlotId || "",
      harvestId: activity?.harvestId || "",
      employeeId: activity?.employeeId || "",
      type: activity?.type as "plantio" | "cultivo" | "colheita" | "irrigacao" | "aplicacao" || "plantio",
      cropTypeId: activity?.cropTypeId || "",
      crop: activity?.crop || "",
      date: activity?.date ? new Date(activity.date).toISOString().split('T')[0] : "",
      hoursWorked: activity?.hoursWorked ? activity.hoursWorked.toString() : "",
      quantity: activity?.quantity ? activity.quantity.toString() : "",
      unit: activity?.unit || "",
      equipmentUsed: activity?.equipmentUsed || "",
      inputsUsed: activity?.inputsUsed || "",
      cost: activity?.cost ? activity.cost.toString() : "",
      notes: activity?.notes || "",
    },
  });

  // Watch for reactive updates
  const selectedPropertyId = form.watch("propertyId");
  const activityType = form.watch("type");
  
  // Filter field plots based on selected property
  const availableFieldPlots = fieldPlots?.filter(
    plot => plot.propertyId === selectedPropertyId
  ) || [];

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const selectedCropType = cropTypes?.find(ct => ct.id === data.cropTypeId);
      const formattedData = {
        ...data,
        date: new Date(data.date).toISOString(),
        crop: selectedCropType?.name || data.crop, // Set crop name for backward compatibility
      };
      
      const response = await fetch("/api/agriculture", {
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
      queryClient.invalidateQueries({ queryKey: ["/api/agriculture"] });
      toast({
        title: "Sucesso",
        description: "Atividade criada com sucesso",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao criar atividade",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const selectedCropType = cropTypes?.find(ct => ct.id === data.cropTypeId);
      const formattedData = {
        ...data,
        date: new Date(data.date).toISOString(),
        crop: selectedCropType?.name || data.crop, // Set crop name for backward compatibility
      };
      
      const response = await fetch(`/api/agriculture/${activity?.id}`, {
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
      queryClient.invalidateQueries({ queryKey: ["/api/agriculture"] });
      toast({
        title: "Sucesso",
        description: "Atividade atualizada com sucesso",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao atualizar atividade",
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

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {activity ? "Editar Atividade" : "Nova Atividade Agrícola"}
          </DialogTitle>
          <DialogDescription>
            {activity ? "Edite as informações da atividade" : "Registre uma nova atividade agrícola"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Informações Básicas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 border-b pb-2">
                  Informações Básicas
                </h4>
                
                <FormField
                  control={form.control}
                  name="propertyId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Propriedade *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a propriedade" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {properties?.map((property) => (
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
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Atividade *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o tipo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="plantio">🌱 Plantio</SelectItem>
                          <SelectItem value="cultivo">🚜 Cultivo</SelectItem>
                          <SelectItem value="colheita">🌾 Colheita</SelectItem>
                          <SelectItem value="irrigacao">💧 Irrigação</SelectItem>
                          <SelectItem value="aplicacao">🧪 Aplicação</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cropTypeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Cultura *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o tipo de cultura" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {cropTypes?.map((cropType) => (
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
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 border-b pb-2">
                  Localização e Recursos
                </h4>

                <FormField
                  control={form.control}
                  name="fieldPlotId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Talhão</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o talhão" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {availableFieldPlots.map((plot) => (
                            <SelectItem key={plot.id} value={plot.id}>
                              {plot.name} ({plot.area} ha)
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
                  name="harvestId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Safra</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a safra" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {harvests?.map((harvest) => (
                            <SelectItem key={harvest.id} value={harvest.id}>
                              {harvest.name}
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
                  name="employeeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Colaborador</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o colaborador" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {employees?.filter(emp => emp.isActive).map((employee) => (
                            <SelectItem key={employee.id} value={employee.id}>
                              {employee.name} {employee.role ? `- ${employee.role}` : ''}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="hoursWorked"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Horas</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.5"
                            placeholder="8.0"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="cost"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Custo (R$)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="0.00" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Campos Específicos por Tipo */}
            {activityType && (
              <div className="space-y-4 border-t pt-4">
                <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                  Detalhes Específicos - {activityType.charAt(0).toUpperCase() + activityType.slice(1)}
                </h4>

                {(activityType === "colheita") && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantidade Colhida</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="Ex: 1500"
                              {...field}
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
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione a unidade" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="kg">Quilogramas (kg)</SelectItem>
                              <SelectItem value="ton">Toneladas (ton)</SelectItem>
                              <SelectItem value="saca">Sacas</SelectItem>
                              <SelectItem value="litros">Litros</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                {(activityType === "aplicacao" || activityType === "irrigacao" || activityType === "cultivo") && (
                  <FormField
                    control={form.control}
                    name="equipmentUsed"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Equipamento Utilizado</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: Pulverizador, Trator, Sistema de irrigação" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {(activityType === "aplicacao" || activityType === "plantio") && (
                  <FormField
                    control={form.control}
                    name="inputsUsed"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {activityType === "plantio" ? "Sementes/Mudas Utilizadas" : "Produtos Aplicados"}
                        </FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder={
                              activityType === "plantio" 
                                ? "Ex: Sementes de milho híbrido - 25kg/ha"
                                : "Ex: Herbicida XYZ - 2L/ha, Inseticida ABC - 500ml/ha"
                            }
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            )}

            {/* Observações */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observações</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Observações adicionais sobre a atividade..."
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Botões */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                className="flex-1 sm:flex-none"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white"
              >
                {isSubmitting 
                  ? "Salvando..." 
                  : activity 
                  ? "Atualizar Atividade" 
                  : "Criar Atividade"
                }
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}