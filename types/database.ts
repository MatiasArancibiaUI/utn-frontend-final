export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  tif: {
    Tables: {
      dataset_info: {
        Row: {
          orden: number;
          texto: string;
        };
        ComputedFields: never;
        Insert: {
          orden: number;
          texto: string;
        };
        Update: {
          orden?: number;
          texto?: string;
        };
        Relationships: [];
      };
      ejecuciones: {
        Row: {
          estado: string;
          finalizada_en: string | null;
          id: number;
          iniciada_en: string;
          mensaje: string | null;
          operaciones_procesadas: number | null;
          origen: string | null;
          version_codigo: string | null;
        };
        ComputedFields: never;
        Insert: {
          estado?: string;
          finalizada_en?: string | null;
          id?: never;
          iniciada_en?: string;
          mensaje?: string | null;
          operaciones_procesadas?: number | null;
          origen?: string | null;
          version_codigo?: string | null;
        };
        Update: {
          estado?: string;
          finalizada_en?: string | null;
          id?: never;
          iniciada_en?: string;
          mensaje?: string | null;
          operaciones_procesadas?: number | null;
          origen?: string | null;
          version_codigo?: string | null;
        };
        Relationships: [];
      };
      indicadores: {
        Row: {
          clave: string;
          descripcion: string;
          ejecucion_id: number | null;
          valor: number | null;
        };
        ComputedFields: never;
        Insert: {
          clave: string;
          descripcion: string;
          ejecucion_id?: number | null;
          valor?: number | null;
        };
        Update: {
          clave?: string;
          descripcion?: string;
          ejecucion_id?: number | null;
          valor?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "indicadores_ejecucion_id_fkey";
            columns: ["ejecucion_id"];
            isOneToOne: false;
            referencedRelation: "ejecuciones";
            referencedColumns: ["id"];
          },
        ];
      };
      limpieza: {
        Row: {
          accion: string;
          filas_afectadas: number | null;
          orden: number;
          problema: string;
        };
        ComputedFields: never;
        Insert: {
          accion: string;
          filas_afectadas?: number | null;
          orden: number;
          problema: string;
        };
        Update: {
          accion?: string;
          filas_afectadas?: number | null;
          orden?: number;
          problema?: string;
        };
        Relationships: [];
      };
      mercado_mep: {
        Row: {
          al30_cierre_ars: number;
          al30d_cierre_usd: number;
          dolar_mep: number | null;
          fecha: string;
        };
        ComputedFields: never;
        Insert: {
          al30_cierre_ars: number;
          al30d_cierre_usd: number;
          dolar_mep?: never;
          fecha: string;
        };
        Update: {
          al30_cierre_ars?: number;
          al30d_cierre_usd?: number;
          dolar_mep?: never;
          fecha?: string;
        };
        Relationships: [];
      };
      operaciones: {
        Row: {
          aporte_al_resultado: number | null;
          caida_primeros_5d: number | null;
          clave: string;
          comisiones_sobre_capital: number;
          cruce_moneda: boolean | null;
          ejecucion_id: number | null;
          fecha_compra: string;
          fecha_venta: string;
          ganadora: boolean | null;
          id_op: string;
          mae: number;
          mfe: number;
          moneda_compra: string;
          moneda_venta: string;
          peso_en_capital: number;
          plazo_dias: number | null;
          resultado_pct: number;
          sector: string;
          suba_primeros_5d: number | null;
          ticker: string;
          tipo_activo: string;
          var_mep_30d_previo: number | null;
        };
        ComputedFields: never;
        Insert: {
          aporte_al_resultado?: never;
          caida_primeros_5d?: number | null;
          clave?: string;
          comisiones_sobre_capital: number;
          cruce_moneda?: never;
          ejecucion_id?: number | null;
          fecha_compra: string;
          fecha_venta: string;
          ganadora?: never;
          id_op: string;
          mae: number;
          mfe: number;
          moneda_compra: string;
          moneda_venta: string;
          peso_en_capital: number;
          plazo_dias?: never;
          resultado_pct: number;
          sector: string;
          suba_primeros_5d?: number | null;
          ticker: string;
          tipo_activo: string;
          var_mep_30d_previo?: number | null;
        };
        Update: {
          aporte_al_resultado?: never;
          caida_primeros_5d?: number | null;
          clave?: string;
          comisiones_sobre_capital?: number;
          cruce_moneda?: never;
          ejecucion_id?: number | null;
          fecha_compra?: string;
          fecha_venta?: string;
          ganadora?: never;
          id_op?: string;
          mae?: number;
          mfe?: number;
          moneda_compra?: string;
          moneda_venta?: string;
          peso_en_capital?: number;
          plazo_dias?: never;
          resultado_pct?: number;
          sector?: string;
          suba_primeros_5d?: number | null;
          ticker?: string;
          tipo_activo?: string;
          var_mep_30d_previo?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "operaciones_ejecucion_id_fkey";
            columns: ["ejecucion_id"];
            isOneToOne: false;
            referencedRelation: "ejecuciones";
            referencedColumns: ["id"];
          },
        ];
      };
      precios_diarios: {
        Row: {
          fecha: string;
          maximo: number;
          minimo: number;
          ticker: string;
        };
        ComputedFields: never;
        Insert: {
          fecha: string;
          maximo: number;
          minimo: number;
          ticker: string;
        };
        Update: {
          fecha?: string;
          maximo?: number;
          minimo?: number;
          ticker?: string;
        };
        Relationships: [];
      };
      registro_limpieza: {
        Row: {
          ejecucion_id: number | null;
          filas_afectadas: number;
          orden: number;
          paso: string;
        };
        ComputedFields: never;
        Insert: {
          ejecucion_id?: number | null;
          filas_afectadas: number;
          orden: number;
          paso: string;
        };
        Update: {
          ejecucion_id?: number | null;
          filas_afectadas?: number;
          orden?: number;
          paso?: string;
        };
        Relationships: [
          {
            foreignKeyName: "registro_limpieza_ejecucion_id_fkey";
            columns: ["ejecucion_id"];
            isOneToOne: false;
            referencedRelation: "ejecuciones";
            referencedColumns: ["id"];
          },
        ];
      };
      resultados_modelos: {
        Row: {
          casos: number;
          ejecucion_id: number | null;
          exactitud: number;
          exactitud_balanceada: number;
          exactitud_ingenua: number;
          modelo: string;
        };
        ComputedFields: never;
        Insert: {
          casos: number;
          ejecucion_id?: number | null;
          exactitud: number;
          exactitud_balanceada: number;
          exactitud_ingenua: number;
          modelo: string;
        };
        Update: {
          casos?: number;
          ejecucion_id?: number | null;
          exactitud?: number;
          exactitud_balanceada?: number;
          exactitud_ingenua?: number;
          modelo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "resultados_modelos_ejecucion_id_fkey";
            columns: ["ejecucion_id"];
            isOneToOne: false;
            referencedRelation: "ejecuciones";
            referencedColumns: ["id"];
          },
        ];
      };
      simulacion_sl_tp: {
        Row: {
          ejecucion_id: number | null;
          resultado_total: number;
          stop_loss: number | null;
          take_profit: number | null;
        };
        ComputedFields: never;
        Insert: {
          ejecucion_id?: number | null;
          resultado_total: number;
          stop_loss?: number | null;
          take_profit?: number | null;
        };
        Update: {
          ejecucion_id?: number | null;
          resultado_total?: number;
          stop_loss?: number | null;
          take_profit?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "simulacion_sl_tp_ejecucion_id_fkey";
            columns: ["ejecucion_id"];
            isOneToOne: false;
            referencedRelation: "ejecuciones";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      v_operaciones: {
        Row: {
          aporte_al_resultado: number | null;
          caida_primeros_5d: number | null;
          comisiones_sobre_capital: number;
          cruce_moneda: boolean | null;
          dia_semana_compra: string | null;
          fecha_compra: string;
          fecha_venta: string;
          ganadora: boolean | null;
          id_op: string;
          mae: number;
          mfe: number;
          moneda_compra: string;
          moneda_venta: string;
          peso_en_capital: number;
          plazo_dias: number | null;
          resultado_pct: number;
          sector: string;
          suba_primeros_5d: number | null;
          ticker: string;
          tipo_activo: string;
          tramo_plazo: string | null;
          var_mep_30d_previo: number | null;
        };
        ComputedFields: never;
        Insert: {
          aporte_al_resultado?: number | null;
          caida_primeros_5d?: number | null;
          comisiones_sobre_capital?: number | null;
          cruce_moneda?: boolean | null;
          dia_semana_compra?: never;
          fecha_compra?: string | null;
          fecha_venta?: string | null;
          ganadora?: boolean | null;
          id_op?: string | null;
          mae?: number | null;
          mfe?: number | null;
          moneda_compra?: string | null;
          moneda_venta?: string | null;
          peso_en_capital?: number | null;
          plazo_dias?: number | null;
          resultado_pct?: number | null;
          sector?: string | null;
          suba_primeros_5d?: number | null;
          ticker?: string | null;
          tipo_activo?: string | null;
          tramo_plazo?: never;
          var_mep_30d_previo?: number | null;
        };
        Update: {
          aporte_al_resultado?: number | null;
          caida_primeros_5d?: number | null;
          comisiones_sobre_capital?: number | null;
          cruce_moneda?: boolean | null;
          dia_semana_compra?: never;
          fecha_compra?: string | null;
          fecha_venta?: string | null;
          ganadora?: boolean | null;
          id_op?: string | null;
          mae?: number | null;
          mfe?: number | null;
          moneda_compra?: string | null;
          moneda_venta?: string | null;
          peso_en_capital?: number | null;
          plazo_dias?: number | null;
          resultado_pct?: number | null;
          sector?: string | null;
          suba_primeros_5d?: number | null;
          ticker?: string | null;
          tipo_activo?: string | null;
          tramo_plazo?: never;
          var_mep_30d_previo?: number | null;
        };
        Relationships: [];
      };
      v_resumen: {
        Row: {
          comisiones: number | null;
          ganadoras: number | null;
          ganancia_promedio: number | null;
          mae_mediana_ganadoras: number | null;
          mae_mediana_perdedoras: number | null;
          operaciones_cerradas: number | null;
          perdida_promedio: number | null;
          resultado_neto: number | null;
          tasa_acierto: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      v_resumen_por_grupo: {
        Row: {
          acierto: number | null;
          aporte_capital: number | null;
          dimension: string | null;
          grupo: string | null;
          operaciones: number | null;
          retorno_promedio: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      v_ultima_actualizacion: {
        Row: {
          actualizado_en: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
    };
    Functions: {
      cargar_resultados: { Args: { p_datos: Json; p_ejecucion_id: number }; Returns: Json };
      es_lector: { Args: never; Returns: boolean };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "tif">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  tif: {
    Enums: {},
  },
} as const;
