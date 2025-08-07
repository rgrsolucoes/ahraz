import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Plus, Edit, Trash2, Truck, Wrench, DollarSign, Calendar } from "lucide-react";
import MachineryFormModal from "@/components/modals/machinery-form";
import MaintenanceFormModal from "@/components/modals/maintenance-form";
import type { Machinery, MachineryMaintenance } from "@shared/schema";

export default function MachineryPage() {
  const [isMachineryModalOpen, setIsMachineryModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [editingMachinery, setEditingMachinery] = useState<Machinery | null>(null);
  const [editingMaintenance, setEditingMaintenance] = useState<MachineryMaintenance | null>(null);
  const { toast } = useToast();

  const { data: machinery, isLoading: machineryLoading } = useQuery<Machinery[]>({
    queryKey: ["/api/machinery"],
  });

  const { data: maintenance, isLoading: maintenanceLoading } = useQuery<MachineryMaintenance[]>({
    queryKey: ["/api/machinery/maintenance"],
  });

  const deleteMachineryMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/machinery/${id}`, {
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
      queryClient.invalidateQueries({ queryKey: ["/api/machinery"] });
      toast({
        title: "Sucesso",
        description: "Maquinário excluído com sucesso",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao excluir maquinário",
        variant: "destructive",
      });
    },
  });

  const deleteMaintenanceMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/machinery/maintenance/${id}`, {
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
      queryClient.invalidateQueries({ queryKey: ["/api/machinery/maintenance"] });
      toast({
        title: "Sucesso",
        description: "Manutenção excluída com sucesso",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao excluir manutenção",
        variant: "destructive",
      });
    },
  });

  const handleEditMachinery = (item: Machinery) => {
    setEditingMachinery(item);
    setIsMachineryModalOpen(true);
  };

  const handleEditMaintenance = (item: MachineryMaintenance) => {
    setEditingMaintenance(item);
    setIsMaintenanceModalOpen(true);
  };

  const handleDeleteMachinery = async (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir este maquinário?")) {
      deleteMachineryMutation.mutate(id);
    }
  };

  const handleDeleteMaintenance = async (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir esta manutenção?")) {
      deleteMaintenanceMutation.mutate(id);
    }
  };

  const handleMachineryModalClose = () => {
    setIsMachineryModalOpen(false);
    setEditingMachinery(null);
  };

  const handleMaintenanceModalClose = () => {
    setIsMaintenanceModalOpen(false);
    setEditingMaintenance(null);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "maintenance":
        return "bg-yellow-100 text-yellow-800";
      case "retired":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Ativo";
      case "maintenance":
        return "Manutenção";
      case "retired":
        return "Aposentado";
      default:
        return status;
    }
  };

  // Calculate summary stats
  const totalMachinery = machinery?.length || 0;
  const activeMachinery = machinery?.filter(m => m.status === "active").length || 0;
  const maintenanceMachinery = machinery?.filter(m => m.status === "maintenance").length || 0;
  const totalMaintenanceCost = maintenance?.reduce((sum, m) => sum + parseFloat(m.cost || "0"), 0) || 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Maquinários</h2>
        <p className="mt-2 text-gray-600">Registre equipamentos e controle manutenções</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Truck className="text-blue-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total de Máquinas</p>
                <p className="text-2xl font-bold text-gray-900">{totalMachinery}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Truck className="text-green-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Máquinas Ativas</p>
                <p className="text-2xl font-bold text-gray-900">{activeMachinery}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Wrench className="text-yellow-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Em Manutenção</p>
                <p className="text-2xl font-bold text-gray-900">{maintenanceMachinery}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <DollarSign className="text-purple-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Custo Manutenção</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(totalMaintenanceCost.toString())}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Machinery Tabs */}
      <Tabs defaultValue="machinery" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="machinery">Maquinários</TabsTrigger>
          <TabsTrigger value="maintenance">Manutenções</TabsTrigger>
        </TabsList>

        <TabsContent value="machinery">
          <Card>
            <CardContent className="p-0">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Equipamentos</h3>
                <Button
                  onClick={() => setIsMachineryModalOpen(true)}
                  className="bg-green-600 hover:bg-green-700"
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Maquinário
                </Button>
              </div>
              
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Modelo</TableHead>
                      <TableHead>Data Aquisição</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {machineryLoading ? (
                      Array.from({ length: 3 }).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                        </TableRow>
                      ))
                    ) : !machinery || machinery.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                          Nenhum maquinário encontrado
                        </TableCell>
                      </TableRow>
                    ) : (
                      machinery.map((item) => (
                        <TableRow key={item.id} className="hover:bg-gray-50">
                          <TableCell className="font-medium">{item.name}</TableCell>
                          <TableCell>{item.type || "Não especificado"}</TableCell>
                          <TableCell>{item.model || "Não informado"}</TableCell>
                          <TableCell>{formatDate(item.purchaseDate)}</TableCell>
                          <TableCell>{formatCurrency(item.purchaseValue)}</TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(item.status || "active")}>
                              {getStatusText(item.status || "active")}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditMachinery(item)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteMachinery(item.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance">
          <Card>
            <CardContent className="p-0">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Histórico de Manutenções</h3>
                <Button
                  onClick={() => setIsMaintenanceModalOpen(true)}
                  className="bg-green-600 hover:bg-green-700"
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Manutenção
                </Button>
              </div>
              
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead>Maquinário</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Custo</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {maintenanceLoading ? (
                      Array.from({ length: 3 }).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                        </TableRow>
                      ))
                    ) : !maintenance || maintenance.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                          Nenhuma manutenção encontrada
                        </TableCell>
                      </TableRow>
                    ) : (
                      maintenance.map((item) => (
                        <TableRow key={item.id} className="hover:bg-gray-50">
                          <TableCell>{formatDate(item.date)}</TableCell>
                          <TableCell className="font-medium">
                            {/* Machinery name would be fetched separately */}
                            Maquinário
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {item.type || "Não especificado"}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatCurrency(item.cost)}</TableCell>
                          <TableCell className="max-w-xs truncate">
                            {item.description || "Sem descrição"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditMaintenance(item)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteMaintenance(item.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <MachineryFormModal
        open={isMachineryModalOpen}
        onOpenChange={handleMachineryModalClose}
        machinery={editingMachinery}
      />

      <MaintenanceFormModal
        open={isMaintenanceModalOpen}
        onOpenChange={handleMaintenanceModalClose}
        maintenance={editingMaintenance}
      />
    </div>
  );
}
