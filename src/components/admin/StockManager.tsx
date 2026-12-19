import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { products, SALE_SIZE } from "@/config/site";
import { saleVariant, stockKeyFor } from "@/lib/ordering";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Save, TrendingUp } from "lucide-react";

interface StockRow {
  id: string;
  product_id: string;
  size: string;
  quantity: number;
}

/**
 * Una fila por gusto de la carta, en el mismo orden: se vende un solo tamaño
 * y pollo palta solo con queso fresco (su stock se guarda como "mexican-chicken-cheddar").
 * Las filas viejas (XL, queso cremoso) siguen en la base pero ya no se muestran ni se venden.
 */
const SOLD = products.map((p) => {
  const variant = saleVariant(p);
  return {
    key: stockKeyFor(p),
    name: variant ? `${p.name} · ${variant.label}` : p.name,
    price: p.price,
    available: p.available,
  };
});

const StockManager = () => {
  const queryClient = useQueryClient();
  // Cantidades editadas, por clave de stock
  const [edits, setEdits] = useState<Record<string, number>>({});

  const { data: stock, isLoading } = useQuery({
    queryKey: ["admin-stock"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("product_stock")
        .select("*")
        .order("product_id");
      if (error) throw error;
      return data as StockRow[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (rows: { product_id: string; quantity: number }[]) => {
      // upsert: si un gusto todavía no tiene su fila de stock, la crea
      const { error } = await supabase
        .from("product_stock")
        .upsert(
          rows.map((r) => ({ ...r, size: SALE_SIZE })),
          { onConflict: "product_id,size" }
        );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-stock"] });
      queryClient.invalidateQueries({ queryKey: ["product-stock"] });
    },
  });

  const savedQuantity = (key: string) =>
    stock?.find((r) => r.product_id === key && r.size === SALE_SIZE)?.quantity ?? 0;

  const getValue = (key: string) => (edits[key] !== undefined ? edits[key] : savedQuantity(key));

  const handleSaveAll = async () => {
    const entries = Object.entries(edits);
    if (entries.length === 0) return;

    try {
      await saveMutation.mutateAsync(entries.map(([product_id, quantity]) => ({ product_id, quantity })));
      setEdits({});
      toast.success("Stock actualizado");
    } catch {
      toast.error("Error al actualizar stock");
    }
  };

  const potentialRevenue = SOLD.reduce((sum, item) => sum + getValue(item.key) * item.price, 0);

  if (isLoading) return <p>Cargando stock...</p>;

  return (
    <div className="space-y-4">
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-full">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Potencial de ingresos
              </p>
              <p className="text-xs text-muted-foreground">
                Si vendiéramos todo el stock actual
              </p>
            </div>
          </div>
          <p className="text-3xl font-bold text-primary">
            ${potentialRevenue.toLocaleString("es-AR")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="space-y-1">
            <CardTitle>Gestión de Stock</CardTitle>
            <p className="text-sm text-muted-foreground">Burritos disponibles de cada gusto (tamaño único).</p>
          </div>
          <Button onClick={handleSaveAll} disabled={Object.keys(edits).length === 0 || saveMutation.isPending}>
            <Save className="h-4 w-4 mr-2" /> Guardar cambios
          </Button>
        </CardHeader>
        <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Gusto</TableHead>
              <TableHead className="w-32">Cantidad</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SOLD.map((item) => (
              <TableRow key={item.key}>
                <TableCell className="font-medium">
                  {item.name}
                  {!item.available && <span className="ml-2 text-xs text-muted-foreground">(no disponible en la carta)</span>}
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={0}
                    className="w-24"
                    aria-label={`Cantidad de ${item.name}`}
                    value={getValue(item.key)}
                    onChange={(e) =>
                      setEdits((prev) => ({
                        ...prev,
                        [item.key]: Math.max(0, parseInt(e.target.value) || 0),
                      }))
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default StockManager;
