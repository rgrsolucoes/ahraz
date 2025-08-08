import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Plus, Edit, Trash2, Sprout, Wheat, TreePine, Calendar, MapPin, User } from "lucide-react";
import AgricultureFormModal from "@/components/modals/agriculture-form";
import { CropTypeForm } from "@/components/modals/crop-type-form";
import { CropVarietyForm } from "@/components/modals/crop-variety-form";
import { HarvestForm } from "@/components/modals/harvest-form";
import { FieldPlotForm } from "@/components/modals/field-plot-form";
import ActivityFormModal from "@/components/modals/activity-form";
import { EmployeeForm } from "@/components/modals/employee-form";
import type { AgricultureActivity, CropType, CropVariety, Harvest, FieldPlot, Employee } from "@shared/schema";
import { formatDate } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Agriculture() {
  const queryClient = useQueryClient();

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<AgricultureActivity | null>(null);
  const [cropTypeModalOpen, setCropTypeModalOpen] = useState(false);
  const [editingCropType, setEditingCropType] = useState<CropType | null>(null);
  const [cropVarietyModalOpen, setCropVarietyModalOpen] = useState(false);
  const [editingCropVariety, setEditingCropVariety] = useState<CropVariety | null>(null);
  const [harvestModalOpen, setHarvestModalOpen] = useState(false);
  const [editingHarvest, setEditingHarvest] = useState<Harvest | null>(null);
  const [fieldPlotModalOpen, setFieldPlotModalOpen] = useState(false);
  const [editingFieldPlot, setEditingFieldPlot] = useState<FieldPlot | null>(null);
  const [employeeModalOpen, setEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // Queries
  const { data: activities = [], isLoading } = useQuery<AgricultureActivity[]>({
    queryKey: ["/api/agriculture"],
  });

  const { data: properties = [] } = useQuery<any[]>({
    queryKey: ["/api/properties"],
  });

  const { data: cropTypes = [], isLoading: cropTypesLoading } = useQuery<CropType[]>({
    queryKey: ["/api/crop-types"],
  });

  const { data: cropVarieties = [], isLoading: cropVarietiesLoading } = useQuery<CropVariety[]>({
    queryKey: ["/api/crop-varieties"],
  });

  const { data: harvests = [], isLoading: harvestsLoading } = useQuery<Harvest[]>({
    queryKey: ["/api/harvests"],
  });

  const { data: fieldPlots = [], isLoading: fieldPlotsLoading } = useQuery<FieldPlot[]>({
    queryKey: ["/api/field-plots"],
  });

  const { data: employees = [], isLoading: employeesLoading } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  // Delete mutations
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/agriculture/${id}`, {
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
      queryClient.invalidateQueries({ queryKey: ["/api/agriculture"] });
      toast({ title: "Atividade excluída com sucesso" });
    },
    onError: () => {
      toast({ title: "Falha ao excluir atividade", variant: "destructive" });
    },
  });

  const deleteCropTypeMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/crop-types/${id}`, {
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
      queryClient.invalidateQueries({ queryKey: ["/api/crop-types"] });
      toast({ title: "Tipo de cultura excluído com sucesso" });
    },
    onError: () => {
      toast({ title: "Falha ao excluir tipo de cultura", variant: "destructive" });
    },
  });

  const deleteCropVarietyMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/crop-varieties/${id}`, {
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
      queryClient.invalidateQueries({ queryKey: ["/api/crop-varieties"] });
      toast({ title: "Variedade excluída com sucesso" });
    },
    onError: () => {
      toast({ title: "Falha ao excluir variedade", variant: "destructive" });
    },
  });

  const deleteHarvestMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/harvests/${id}`, {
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
      queryClient.invalidateQueries({ queryKey: ["/api/harvests"] });
      toast({ title: "Safra excluída com sucesso" });
    },
    onError: () => {
      toast({ title: "Falha ao excluir safra", variant: "destructive" });
    },
  });

  const deleteFieldPlotMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/field-plots/${id}`, {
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
      queryClient.invalidateQueries({ queryKey: ["/api/field-plots"] });
      toast({ title: "Talhão excluído com sucesso" });
    },
    onError: () => {
      toast({ title: "Falha ao excluir talhão", variant: "destructive" });
    },
  });

  const deleteEmployeeMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/employees/${id}`, {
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
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      toast({ title: "Colaborador excluído com sucesso" });
    },
    onError: () => {
      toast({ title: "Falha ao excluir colaborador", variant: "destructive" });
    },
  });

  // Helper functions
  const getTypeColor = (type: string) => {
    switch (type) {
      case "plantio":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "cultivo":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "colheita":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planejada":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "ativa":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "finalizada":
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const getPropertyName = (propertyId: string) => {
    const property = properties.find((p: any) => p.id === propertyId);
    return property ? property.name : "Propriedade não encontrada";
  };

  const getCropTypeName = (cropTypeId: string) => {
    const cropType = cropTypes.find((ct) => ct.id === cropTypeId);
    return cropType ? cropType.name : "Tipo não encontrado";
  };

  // Handle functions
  const handleEdit = (activity: AgricultureActivity) => {
    setEditingActivity(activity);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir esta atividade?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleModalClose = (open: boolean) => {
    if (!open) {
      setIsModalOpen(false);
      setEditingActivity(null);
    }
  };

  const handleEditCropType = (cropType: CropType) => {
    setEditingCropType(cropType);
    setCropTypeModalOpen(true);
  };

  const handleDeleteCropType = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir este tipo de cultura?")) {
      deleteCropTypeMutation.mutate(id);
    }
  };

  const handleEditCropVariety = (cropVariety: CropVariety) => {
    setEditingCropVariety(cropVariety);
    setCropVarietyModalOpen(true);
  };

  const handleDeleteCropVariety = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir esta variedade?")) {
      deleteCropVarietyMutation.mutate(id);
    }
  };

  const handleEditHarvest = (harvest: Harvest) => {
    setEditingHarvest(harvest);
    setHarvestModalOpen(true);
  };

  const handleDeleteHarvest = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir esta safra?")) {
      deleteHarvestMutation.mutate(id);
    }
  };

  const handleEditFieldPlot = (fieldPlot: FieldPlot) => {
    setEditingFieldPlot(fieldPlot);
    setFieldPlotModalOpen(true);
  };

  const handleDeleteFieldPlot = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir este talhão?")) {
      deleteFieldPlotMutation.mutate(id);
    }
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setEmployeeModalOpen(true);
  };

  const handleDeleteEmployee = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir este colaborador?")) {
      deleteEmployeeMutation.mutate(id);
    }
  };

  const formatDateBR = (date: string | Date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return formatDate(dateObj, "dd/MM/yyyy", { locale: ptBR });
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Agricultura</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Gerencie culturas, variedades, safras e talhões
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <Tabs defaultValue="activities" className="w-full">
          <TabsList className="grid w-full grid-cols-6 h-auto p-2 bg-gray-50 dark:bg-gray-800">
            <TabsTrigger value="activities" className="flex flex-col items-center gap-1 py-3 px-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">
              <Sprout className="h-5 w-5" />
              <span className="text-xs font-medium">Atividades</span>
            </TabsTrigger>
            <TabsTrigger value="crop-types" className="flex flex-col items-center gap-1 py-3 px-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">
              <Wheat className="h-5 w-5" />
              <span className="text-xs font-medium">Tipos</span>
            </TabsTrigger>
            <TabsTrigger value="varieties" className="flex flex-col items-center gap-1 py-3 px-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">
              <TreePine className="h-5 w-5" />
              <span className="text-xs font-medium">Variedades</span>
            </TabsTrigger>
            <TabsTrigger value="harvests" className="flex flex-col items-center gap-1 py-3 px-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">
              <Calendar className="h-5 w-5" />
              <span className="text-xs font-medium">Safras</span>
            </TabsTrigger>
            <TabsTrigger value="field-plots" className="flex flex-col items-center gap-1 py-3 px-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">
              <MapPin className="h-5 w-5" />
              <span className="text-xs font-medium">Talhões</span>
            </TabsTrigger>
            <TabsTrigger value="employees" className="flex flex-col items-center gap-1 py-3 px-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">
              <User className="h-5 w-5" />
              <span className="text-xs font-medium">Colaboradores</span>
            </TabsTrigger>
          </TabsList>

          {/* Activities Tab */}
          <TabsContent value="activities" className="p-6">
            <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Atividades Agrícolas</CardTitle>
                <Button
                  onClick={() => setIsModalOpen(true)}
                  style={{ 
                    backgroundColor: '#228B22', 
                    color: 'white',
                    border: 'none'
                  }}
                  className="hover:opacity-90 font-medium px-4 py-2 rounded-md"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Atividade
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : activities.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Nenhuma atividade cadastrada
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Cultura</TableHead>
                      <TableHead>Propriedade</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Quantidade</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activities.map((activity) => (
                      <TableRow key={activity.id}>
                        <TableCell>
                          <Badge className={getTypeColor(activity.type)}>
                            {activity.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">{activity.crop}</TableCell>
                        <TableCell>{getPropertyName(activity.propertyId)}</TableCell>
                        <TableCell>{formatDateBR(activity.date)}</TableCell>
                        <TableCell>
                          {activity.quantity && activity.unit
                            ? `${activity.quantity} ${activity.unit}`
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(activity)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(activity.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
            </Card>
          </TabsContent>

          {/* Crop Types Tab */}
          <TabsContent value="crop-types" className="p-6">
            <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Tipos de Cultura</CardTitle>
                <Button
                  onClick={() => setCropTypeModalOpen(true)}
                  style={{ 
                    backgroundColor: '#228B22', 
                    color: 'white',
                    border: 'none'
                  }}
                  className="hover:opacity-90 font-medium px-4 py-2 rounded-md"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Tipo
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {cropTypesLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : cropTypes.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Nenhum tipo de cultura cadastrado
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Data de Criação</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cropTypes.map((cropType) => (
                      <TableRow key={cropType.id}>
                        <TableCell className="font-medium">{cropType.name}</TableCell>
                        <TableCell>{cropType.description || "-"}</TableCell>
                        <TableCell>{formatDateBR(cropType.createdAt)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditCropType(cropType)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteCropType(cropType.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
            </Card>
          </TabsContent>

          {/* Crop Varieties Tab */}
          <TabsContent value="varieties" className="p-6">
            <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Variedades de Cultura</CardTitle>
                <Button
                  onClick={() => setCropVarietyModalOpen(true)}
                  style={{ 
                    backgroundColor: '#228B22', 
                    color: 'white',
                    border: 'none'
                  }}
                  className="hover:opacity-90 font-medium px-4 py-2 rounded-md"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Variedade
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {cropVarietiesLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : cropVarieties.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Nenhuma variedade cadastrada
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Tipo de Cultura</TableHead>
                      <TableHead>Ciclo (dias)</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cropVarieties.map((variety) => (
                      <TableRow key={variety.id}>
                        <TableCell className="font-medium">{variety.name}</TableCell>
                        <TableCell>{getCropTypeName(variety.cropTypeId)}</TableCell>
                        <TableCell>{variety.cycleTime || "-"}</TableCell>
                        <TableCell>{variety.description || "-"}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditCropVariety(variety)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteCropVariety(variety.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
            </Card>
          </TabsContent>

          {/* Harvests Tab */}
          <TabsContent value="harvests" className="p-6">
            <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Safras</CardTitle>
                <Button
                  onClick={() => setHarvestModalOpen(true)}
                  style={{ 
                    backgroundColor: '#228B22', 
                    color: 'white',
                    border: 'none'
                  }}
                  className="hover:opacity-90 font-medium px-4 py-2 rounded-md"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Safra
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {harvestsLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : harvests.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Nenhuma safra cadastrada
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Data Início</TableHead>
                      <TableHead>Data Fim</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Observações</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {harvests.map((harvest) => (
                      <TableRow key={harvest.id}>
                        <TableCell className="font-medium">{harvest.name}</TableCell>
                        <TableCell>{formatDateBR(harvest.startDate)}</TableCell>
                        <TableCell>{formatDateBR(harvest.endDate)}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(harvest.status)}>
                            {harvest.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{harvest.notes || "-"}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditHarvest(harvest)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteHarvest(harvest.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
            </Card>
          </TabsContent>

          {/* Field Plots Tab */}
          <TabsContent value="field-plots" className="p-6">
            <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Talhões</CardTitle>
                <Button
                  onClick={() => setFieldPlotModalOpen(true)}
                  style={{ 
                    backgroundColor: '#228B22', 
                    color: 'white',
                    border: 'none'
                  }}
                  className="hover:opacity-90 font-medium px-4 py-2 rounded-md"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Talhão
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {fieldPlotsLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : fieldPlots.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Nenhum talhão cadastrado
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Propriedade</TableHead>
                      <TableHead>Área (ha)</TableHead>
                      <TableHead>Tipo de Solo</TableHead>
                      <TableHead>Observações</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fieldPlots.map((fieldPlot) => (
                      <TableRow key={fieldPlot.id}>
                        <TableCell className="font-medium">{fieldPlot.name}</TableCell>
                        <TableCell>{getPropertyName(fieldPlot.propertyId)}</TableCell>
                        <TableCell>{fieldPlot.area}</TableCell>
                        <TableCell>{fieldPlot.soilType || "-"}</TableCell>
                        <TableCell>{fieldPlot.notes || "-"}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditFieldPlot(fieldPlot)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteFieldPlot(fieldPlot.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
            </Card>
          </TabsContent>

          {/* Employees Tab */}
          <TabsContent value="employees" className="p-6">
            <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Colaboradores</CardTitle>
                <Button
                  onClick={() => setEmployeeModalOpen(true)}
                  style={{ 
                    backgroundColor: '#228B22', 
                    color: 'white',
                    border: 'none'
                  }}
                  className="hover:opacity-90 font-medium px-4 py-2 rounded-md"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Colaborador
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {employeesLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : employees.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Nenhum colaborador cadastrado
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Função</TableHead>
                      <TableHead>Telefone</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Valor/Hora</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employees.map((employee) => (
                      <TableRow key={employee.id}>
                        <TableCell className="font-medium">{employee.name}</TableCell>
                        <TableCell>{employee.role || "Operador"}</TableCell>
                        <TableCell>{employee.phone || "-"}</TableCell>
                        <TableCell>{employee.email || "-"}</TableCell>
                        <TableCell>
                          {employee.hourlyRate ? `R$ ${parseFloat(employee.hourlyRate).toFixed(2)}` : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge className={employee.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                            {employee.isActive ? "Ativo" : "Inativo"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditEmployee(employee)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteEmployee(employee.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      <AgricultureFormModal
        open={isModalOpen}
        onOpenChange={handleModalClose}
        activity={editingActivity}
        properties={properties}
      />

      <CropTypeForm
        open={cropTypeModalOpen}
        onClose={() => {
          setCropTypeModalOpen(false);
          setEditingCropType(null);
        }}
        cropType={editingCropType}
      />

      <CropVarietyForm
        open={cropVarietyModalOpen}
        onClose={() => {
          setCropVarietyModalOpen(false);
          setEditingCropVariety(null);
        }}
        cropVariety={editingCropVariety}
      />

      <HarvestForm
        open={harvestModalOpen}
        onClose={() => {
          setHarvestModalOpen(false);
          setEditingHarvest(null);
        }}
        harvest={editingHarvest}
      />

      <FieldPlotForm
        open={fieldPlotModalOpen}
        onClose={() => {
          setFieldPlotModalOpen(false);
          setEditingFieldPlot(null);
        }}
        fieldPlot={editingFieldPlot}
      />

      <EmployeeForm
        isOpen={employeeModalOpen}
        onOpenChange={(open) => {
          setEmployeeModalOpen(open);
          if (!open) setEditingEmployee(null);
        }}
        employee={editingEmployee}
      />

      <ActivityFormModal
        open={isModalOpen}
        onOpenChange={handleModalClose}
        activity={editingActivity}
      />
    </div>
  );
}