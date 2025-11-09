"use client";

import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import FileDrop from "./FileDrop";
import MappingTable from "./MappingTable";
import { suggestMappings } from "../lib/mapping";

function useObjectUrl(file?: File) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return url;
}

const CatalogAssistant = forwardRef(function CatalogAssistant(_, ref: React.Ref<{ focusUpload: () => void }>) {
  const [marketplace, setMarketplace] = useState<string>("amazon");
  const [templateFile, setTemplateFile] = useState<File | undefined>();
  const [rawFile, setRawFile] = useState<File | undefined>();
  const [templateHeaders, setTemplateHeaders] = useState<string[]>([]);
  const [sourceHeaders, setSourceHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string | null>>({});
  const [busy, setBusy] = useState(false);
  const uploadRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    focusUpload: () => uploadRef.current?.scrollIntoView({ behavior: "smooth" })
  }));

  // Extract headers client-side for preview using SheetJS in the API? Simpler: we ask API to return headers from both files.
  async function analyzeFiles(tf: File | undefined, rf: File | undefined) {
    if (!tf || !rf) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("template", tf);
      fd.append("raw", rf);
      fd.append("marketplace", marketplace);
      fd.append("mode", "analyze");
      const res = await fetch("/api/fill-catalog", { method: "POST", body: fd });
      if (!res.ok) throw new Error("Analyze failed");
      const json = await res.json();
      setTemplateHeaders(json.templateHeaders);
      setSourceHeaders(json.sourceHeaders);
      setMapping(suggestMappings(json.templateHeaders, json.sourceHeaders, marketplace));
    } catch (e) {
      console.error(e);
      alert("Failed to analyze files. Ensure they are valid .xlsx or .csv");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { analyzeFiles(templateFile, rawFile); }, [templateFile, rawFile, marketplace]);

  async function generate() {
    if (!templateFile || !rawFile) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("template", templateFile);
      fd.append("raw", rawFile);
      fd.append("marketplace", marketplace);
      fd.append("mapping", JSON.stringify(mapping));
      fd.append("mode", "generate");
      const res = await fetch("/api/fill-catalog", { method: "POST", body: fd });
      if (!res.ok) throw new Error("Generate failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const ts = new Date().toISOString().slice(0,19).replace(/[:T]/g, "-");
      a.download = `${marketplace}-filled-${ts}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert("Failed to generate filled sheet");
    } finally {
      setBusy(false);
    }
  }

  const canGenerate = useMemo(() => templateHeaders.length > 0 && sourceHeaders.length > 0, [templateHeaders, sourceHeaders]);

  return (
    <div className="grid" style={{ gap: 12 }}>
      <div className="grid three">
        <div className="card">
          <label className="label" htmlFor="market">Marketplace</label>
          <select id="market" className="input" value={marketplace} onChange={e => setMarketplace(e.target.value)}>
            <option value="amazon">Amazon</option>
            <option value="flipkart">Flipkart</option>
            <option value="meesho">Meesho</option>
            <option value="myntra">Myntra</option>
          </select>
        </div>
        <div className="card" ref={uploadRef}>
          <FileDrop label="Upload Template (marketplace sheet)" accept=".xlsx,.csv" onFile={setTemplateFile} />
        </div>
        <div className="card">
          <FileDrop label="Upload Raw Product Data" accept=".xlsx,.csv" onFile={setRawFile} />
        </div>
      </div>

      {templateHeaders.length > 0 && sourceHeaders.length > 0 && (
        <MappingTable templateHeaders={templateHeaders} sourceHeaders={sourceHeaders} mapping={mapping} onChange={setMapping} />
      )}

      <div className="flex" style={{ justifyContent: "flex-end" }}>
        <button className="button" disabled={!canGenerate || busy} onClick={generate}>{busy ? "Working?" : "Generate Filled XLSX"}</button>
      </div>

      <div className="card">
        <div className="label">Tips</div>
        <ul className="small" style={{ margin: 0, paddingLeft: 16 }}>
          <li>Use your official marketplace template for the exact brand/category</li>
          <li>Upload your master catalog export as raw data for auto-mapping</li>
          <li>Adjust any field mapping below before generating</li>
        </ul>
      </div>
    </div>
  );
});

export default CatalogAssistant;
