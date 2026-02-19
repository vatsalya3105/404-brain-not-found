import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Shield, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatsCards } from "@/components/StatsCards";
import { ClaimForm } from "@/components/ClaimForm";
import { CSVUpload } from "@/components/CSVUpload";
import { ResultsTable } from "@/components/ResultsTable";
import { ClaimDetail } from "@/components/ClaimDetail";
import { detectFraud, generateSampleClaims } from "@/lib/fraudDetector";
import type { ClaimInput, FraudResult } from "@/lib/fraudDetector";

const Index = () => {
  const [results, setResults] = useState<FraudResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<FraudResult | null>(null);
  const [prefillData, setPrefillData] = useState<ClaimInput | null>(null);

  const analyzeClaim = useCallback((claim: ClaimInput) => {
    const result = detectFraud(claim);
    setResults(prev => [result, ...prev]);
    setSelectedResult(result);
  }, []);

  const analyzeBatch = useCallback((claims: ClaimInput[]) => {
    const batchResults = claims.map(c => detectFraud(c));
    setResults(prev => [...batchResults, ...prev]);
  }, []);

  const handleImageExtracted = useCallback((claim: ClaimInput) => {
    setPrefillData({ ...claim });
  }, []);

  const loadDemo = useCallback(() => {
    const samples = generateSampleClaims(25);
    analyzeBatch(samples);
  }, [analyzeBatch]);

  return (
    <div className="min-h-screen bg-background scanline">
      <header className="border-b border-border">
        <div className="container max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                <span className="text-gradient-primary">ClaimWatch</span>{" "}
                <span className="text-muted-foreground font-normal">AI</span>
              </h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em]">Fraud Detection System</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={loadDemo} className="font-mono text-xs">
            <Zap className="w-3 h-3 mr-1.5" />
            Load Demo Data
          </Button>
        </div>
      </header>

      <main className="container max-w-7xl mx-auto px-4 py-6 space-y-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <StatsCards results={results} />
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ClaimForm onSubmit={analyzeClaim} prefillData={prefillData} />
          </div>
          <div>
            <CSVUpload onUpload={analyzeBatch} onImageExtracted={handleImageExtracted} />
          </div>
        </div>

        <ResultsTable results={results} onSelect={setSelectedResult} />
      </main>

      <ClaimDetail result={selectedResult} onClose={() => setSelectedResult(null)} />
    </div>
  );
};

export default Index;
