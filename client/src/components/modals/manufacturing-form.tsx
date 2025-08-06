import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ManufacturingProduct } from "@shared/schema";

const manufacturingSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  type: z.string().optional(),
  productionDate: z.string().min(1, "Data de produção é obrigatória"),
  quantity: z.string().min(1, "Quantidade é obrigatória").transform((val) => parseFloat(val)),
  productionCost: z.string().optional().transform((val) => val ? parseFloat(val) : undefined),
  stockQuantity: z.string().optional().transform((val) => val ? parseFloat(val) : 0),
});

type ManufacturingFormValues = z.infer<typeof manufacturingSchema>;

interface ManufacturingFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: ManufacturingProduct | null;
}

export default function ManufacturingFormModal({
  open,
  onOpenChange,
  product,
}: ManufacturingFormModalProps) {
  const { toast } = useToast();

  const form = useForm<ManufacturingFormValues>({
    resolver: zodResolver(manufacturingSchema),
    defaultValues: {
      name: product?.name || "",
      type: product?.type || "",
      productionDate: product?.productionDate ? new Date(product.productionDate).toISOString().split('T')[0] : "",
      quantity: product?.quantity?.toString() || "",
      productionCost: product?.productionCost?.toString() || "",
      stockQuantity: product?.stockQuantity?.toString() || "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/manufacturing", {
        ...data,
        productionDate: new Date(data.productionDate).toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/manufacturing"] });
      toast({
        title: "Sucesso",
        description: "Produto criado com sucesso",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao criar produto",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("PUT", `/api/manufacturing/${product?.id}`, {
        ...data,
        productionDate: new Date(data.productionDate).toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/manufacturing"] });
      toast({
        title: "Sucesso",
        description: "Produto atualizado com sucesso",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao atualizar produto",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ManufacturingFormValues) => {
    if (product) {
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
            {product ? "Editar Produto" : "Novo Produto Manufaturado"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Produto</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Queijo Minas, Iogurte Natural" {...field} />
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
                  <FormControl>
                    <Input placeholder="Ex: Queijo, Iogurte, Manteiga" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="productionDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data de Produção</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantidade</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="stockQuantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estoque Atual</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="productionCost"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Custo de Produção (R$)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="25.50" {...field} />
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
                  ? product
                    ? "Atualizando..."
                    : "Criando..."
                  : product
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
