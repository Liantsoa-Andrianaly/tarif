import { useState, useEffect } from "react";
import axiosInstance from "../dataconnexion/AxiosInstance";
import Cookies from "js-cookie";

export interface AllSimmulationTarif {
  id: number;
  depart: string;
  destination: string;
  mode_transport: string;
  classe: string;
  prix: string;
  actif: boolean;
  poids_min: string;
  poids_max: string;
  date_debut?: string;
  date_fin?: string;
  created_at?: string;
}

export const useAllSimmulationTarifs = (
  limit: number,
  offset: number,
  depart?: string,
  destination?: string
) => {
  const [data, setData] = useState<AllSimmulationTarif[]>([]);
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchTarifs = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await axiosInstance.get("/core/all_simulations_tarif/", {
          params: {
            limit,
            offset,
            depart,
            destination,
          },
          headers: {
            Authorization: `Bearer ${Cookies.get("accessToken")}`,
          },
        });

        setData(res.data.results);
        setCount(res.data.count); // total en base
      } catch (err: any) {
        setError(
          err.response?.data?.detail ||
          err.message ||
          "Erreur récupération tarifs"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTarifs();
  }, [limit, offset, depart, destination]);

  return { data, count, loading, error };
};