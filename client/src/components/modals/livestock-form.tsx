import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { LivestockRecord, Property } from "@shared/schema";

const livestockSchema = z.object({
  propertyId: z.string().min(1, "Propriedade é obrigatória"),
  date: z.string().min(1, "Data é obrigatória"),
  milkQuantity: z.string().optional().transform((val) => val ? parseFloat(val) : undefined),
  animalType: z.string().optional(),
  notes: z.string().optional(),
});

type LivestockFormValues = z.infer<typeof livestockSchema>;

interface LivestockFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record?: LivestockRecord | null;
}

export default function LivestockFormModal({
  open,
  onOpenChange,
  record,
}: LivestockFormModalProps) {
  const { toast } = useToast();

  const { data: properties } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const form = useForm<LivestockFormValues>({
    resolver: zodResolver(livestockSchema),
    defaultValues: {
      propertyId: record?.propertyId || "",
      date: record?.date ? new Date(record.date).toISOString().split('T')[0] : "",
      milkQuantity: record?.milkQuantity?.toString() || "",
      animalType: record?.animalType || "",
      notes: record?.notes || "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const formattedData = {
        ...data,
        date: new Date(data.date).toISOString(),
      };
      
      const response = await fetch("/api/livestock", {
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
      queryClient.invalidateQueries({ queryKey: ["/api/livestock"] });
      toast({
        title: "Sucesso",
        description: "Registro criado com sucesso",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao criar registro",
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
      
      const formattedData = {
        ...data,
        date: new Date(data.date).toISOString(),
      };
      
      const response = await fetch(`/api/livestock/${record?.id}`, {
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
      queryClient.invalidateQueries({ queryKey: ["/api/livestock"] });
      toast({
        title: "Sucesso",
        description: "Registro atualizado com sucesso",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao atualizar registro",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LivestockFormValues) => {
    if (record) {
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
            {record ? "Editar Registro" : "Novo Registro de Pecuária"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="propertyId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Propriedade</FormLabel>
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
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="milkQuantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantidade de Leite (litros)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="85.5" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="animalType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Animal</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Vaca, Cabra, Ovelha" {...field} />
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
                      rows={3}
                      placeholder="Observações sobre a ordenha"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
              >
                {isSubmitting
                  ? record
                    ? "Atualizando..."
                    : "Criando..."
                  : record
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
