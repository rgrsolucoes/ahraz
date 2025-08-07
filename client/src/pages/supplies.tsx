import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Plus, Edit, Trash2, Search, Package, AlertTriangle, ShoppingCart, TrendingDown } from "lucide-react";
import SupplyFormModal from "@/components/modals/supply-form";
import type { Supply } from "@shared/schema";

export default function Supplies() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupply, setEditingSupply] = useState<Supply | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const { toast } = useToast();

  const { data: supplies, isLoading } = useQuery<Supply[]>({
    queryKey: ["/api/supplies"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/supplies/${id}`, {
        method: "DELETE",
        headers,
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/supplies"] });
      toast({
        title: "Sucesso",
        description: "Insumo excluído com sucesso",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao excluir insumo",
        variant: "destructive",
      });
    },
  });

  const filteredSupplies = supplies?.filter((supply) => {
    const matchesSearch = supply.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || supply.type === typeFilter;
    return matchesSearch && matchesType;
  }) || [];

  const handleEdit = (supply: Supply) => {
    setEditingSupply(supply);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir este insumo?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingSupply(null);
  };

  const formatDate = (date: string | null) => {
    if (!date) return "Não informado";
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const formatCurrency = (value: string | null) => {
    if (!value) return "R$ 0,00";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(parseFloat(value));
  };

  const getStockStatus = (quantity: string | null) => {
    const qty = parseFloat(quantity || "0");
    if (qty === 0) return { color: "bg-red-100 text-red-800", text: "Sem estoque" };
    if (qty < 10) return { color: "bg-yellow-100 text-yellow-800", text: "Estoque baixo" };
    return { color: "bg-green-100 text-green-800", text: "Estoque ok" };
  };

  // Calculate summary stats
  const totalSupplies = supplies?.length || 0;
  const totalValue = supplies?.reduce((sum, supply) => {
    const qty = parseFloat(supply.stockQuantity || "0");
    const cost = parseFloat(supply.unitCost || "0");
    return sum + (qty * cost);
  }, 0) || 0;
  const lowStockItems = supplies?.filter(supply => parseFloat(supply.stockQuantity || "0") < 10).length || 0;
  const outOfStock = supplies?.filter(supply => parseFloat(supply.stockQuantity || "0") === 0).length || 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Suprimentos</h2>
            <p className="mt-2 text-gray-600">Controle insumos, sementes e fertilizantes</p>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="mt-4 sm:mt-0 bg-green-600 hover:bg-green-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Novo Insumo
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="text-blue-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total de Insumos</p>
                <p className="text-2xl font-bold text-gray-900">{totalSupplies}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <ShoppingCart className="text-green-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Valor em Estoque</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(totalValue.toString())}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="text-yellow-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Estoque Baixo</p>
                <p className="text-2xl font-bold text-gray-900">{lowStockItems}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="text-red-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Sem Estoque</p>
                <p className="text-2xl font-bold text-gray-900">{outOfStock}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Pesquisar insumos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filtrar por tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                <SelectItem value="semente">Semente</SelectItem>
                <SelectItem value="fertilizante">Fertilizante</SelectItem>
                <SelectItem value="defensivo">Defensivo</SelectItem>
                <SelectItem value="combustivel">Combustível</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Supplies Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Estoque</TableHead>
                  <TableHead>Custo Unit.</TableHead>
                  <TableHead>Fornecedor</TableHead>
                  <TableHead>Compra</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredSupplies.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                      Nenhum insumo encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSupplies.map((supply) => {
                    const stockStatus = getStockStatus(supply.stockQuantity);
                    return (
                      <TableRow key={supply.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium">{supply.name}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {supply.type || "Não especificado"}
                          </Badge>
                        </TableCell>
                        <TableCell>{supply.stockQuantity || "0"}</TableCell>
                        <TableCell>{formatCurrency(supply.unitCost)}</TableCell>
                        <TableCell>{supply.supplier || "Não informado"}</TableCell>
                        <TableCell>{formatDate(supply.purchaseDate)}</TableCell>
                        <TableCell>
                          <Badge className={stockStatus.color}>
                            {stockStatus.text}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(supply)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(supply.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <SupplyFormModal
        open={isModalOpen}
        onOpenChange={handleModalClose}
        supply={editingSupply}
      />
    </div>
  );
}
