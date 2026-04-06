import { useState, useCallback } from "react";
import type { DamageAnalysisResponse } from "../types";
import { analyzeDamage } from "../services/api";

interface UseDamageAnalysisReturn {
  result: DamageAnalysisResponse | null;
  isLoading: boolean;
  error: string | null;
  analyze: (file: File, vlmMode?: string) => Promise<void>;
  reset: () => void;
}

export function useDamageAnalysis(): UseDamageAnalysisReturn {
  const [result, setResult] = useState<DamageAnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = useCallback(async (file: File, vlmMode?: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await analyzeDamage(file, vlmMode);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return { result, isLoading, error, analyze, reset };
}
