import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { 
  MapPin, 
  Sprout, 
  DollarSign, 
  Dog,
  TrendingUp,
  ShoppingCart,
  Truck
} from "lucide-react";

interface DashboardStats {
  properties: number;
  plantedArea: number;
  revenue: number;
  milkProduction: number;
}

interface RecentActivity {
  id: string;
  type: string;
  description: string;
  date: string;
  icon: string;
}

export default function Dashboard() {
  const { company } = useAuth();

  // Mock data for demonstration - replace with real API calls
  const stats: DashboardStats = {
    properties: 3,
    plantedArea: 45.2,
    revenue: 28540,
    milkProduction: 1240
  };

  const recentActivities: RecentActivity[] = [
    {
      id: "1",
      type: "agriculture",
      description: "Plantio de milho na Fazenda Norte",
      date: "Há 2 horas",
      icon: "seedling"
    },
    {
      id: "2",
      type: "livestock",
      description: "Ordenha registrada - 85 litros",
      date: "Há 4 horas",
      icon: "dog"
    },
    {
      id: "3",
      type: "commercial",
      description: "Venda de queijos - R$ 450,00",
      date: "Ontem",
      icon: "shopping-cart"
    },
    {
      id: "4",
      type: "machinery",
      description: "Manutenção do trator finalizada",
      date: "Há 2 dias",
      icon: "truck"
    }
  ];

  const getActivityIcon = (iconType: string) => {
    switch (iconType) {
      case "seedling":
        return <Sprout className="text-green-600 h-3 w-3" />;
      case "dog":
        return <Dog className="text-blue-600 h-3 w-3" />;
      case "shopping-cart":
        return <ShoppingCart className="text-emerald-600 h-3 w-3" />;
      case "truck":
        return <Truck className="text-orange-600 h-3 w-3" />;
      default:
        return <Sprout className="text-green-600 h-3 w-3" />;
    }
  };

  const getActivityBgColor = (iconType: string) => {
    switch (iconType) {
      case "seedling":
        return "bg-green-100";
      case "dog":
        return "bg-blue-100";
      case "shopping-cart":
        return "bg-emerald-100";
      case "truck":
        return "bg-orange-100";
      default:
        return "bg-green-100";
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
        <p className="mt-2 text-gray-600">
          Visão geral das atividades da sua propriedade rural
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <MapPin className="text-green-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Propriedades</p>
                <p className="text-2xl font-bold text-gray-900">{stats.properties}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Sprout className="text-blue-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Área Plantada</p>
                <p className="text-2xl font-bold text-gray-900">{stats.plantedArea}</p>
                <p className="text-xs text-gray-500">hectares</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <DollarSign className="text-emerald-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Receita Mensal</p>
                <p className="text-2xl font-bold text-gray-900">
                  R$ {stats.revenue.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Dog className="text-orange-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Produção de Leite</p>
                <p className="text-2xl font-bold text-gray-900">{stats.milkProduction}</p>
                <p className="text-xs text-gray-500">litros/dia</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Recent Activities */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Receita Mensal</h3>
                <select className="text-sm border border-gray-300 rounded-md px-3 py-1">
                  <option>Últimos 6 meses</option>
                  <option>Último ano</option>
                </select>
              </div>
              <div className="h-80 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg">
                <div className="text-center">
                  <TrendingUp className="text-gray-400 h-12 w-12 mx-auto mb-4" />
                  <p className="text-gray-500">
                    Gráfico de receita será implementado aqui
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activities */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              Atividades Recentes
            </h3>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className={`w-8 h-8 ${getActivityBgColor(activity.icon)} rounded-full flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    {getActivityIcon(activity.icon)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.description}
                    </p>
                    <p className="text-xs text-gray-500">{activity.date}</p>
                  </div>
                </div>
              ))}
            </div>

            <button className="w-full mt-4 text-sm text-green-600 hover:text-green-700 font-medium">
              Ver todas as atividades
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
