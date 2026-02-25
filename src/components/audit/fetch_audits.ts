  import { useState, useEffect } from "react";
  import axiosInstance from "../dataconnexion/AxiosInstance";
  import Cookies from "js-cookie";

  export interface AuditRowData {
    [key: string]: string | number;
    id: number;
    created_at: string;
  }

  export interface AuditAction {
    id: number;
    action: string;
    table_name: string;
    row_id: string;
    username: string;
    dateheure: string;
    old_data: AuditRowData;
    new_data: AuditRowData;
  }

  export const useAuditActions = (
    limit: number,
    offset: number,
    action?: string,
    search?: string
  ) => {
    const [data, setData] = useState<AuditAction[]>([]);
    const [count, setCount] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    useEffect(() => {
      const fetchData = async () => {
        setLoading(true);
        setError("");

        try {
          // const token = Cookies.get("accessToken") || "";
          const res = await axiosInstance.get("/core/auditactions/", {
            params: {
              limit,
              offset,
              action,
              search,
            },
            headers: {
              Authorization: `Bearer ${Cookies.get("accessToken")}`,
            },
          });

          // Ici on prend uniquement la propriété `results`
          setData(res.data.results || []);
          setCount(res.data.count || []);
        } catch (err: any) {
          setError(err.response?.data?.detail || err.message || "Erreur inconnue");
        } finally {
          setLoading(false);
        }
      };

      fetchData();
    }, [limit, offset, action, search]);

    return { data, count, loading, error };
  };