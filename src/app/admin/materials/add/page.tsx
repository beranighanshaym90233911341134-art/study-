"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../../admin.module.css";
import Link from "next/link";

export default function AddMaterial() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "PDF",
    url: "",
  });
  const [uploadMode, setUploadMode] = useState<"LINK" | "FILE">("LINK");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let finalUrl = formData.url;

      if (uploadMode === "FILE" && selectedFile) {
        const fileData = new FormData();
        fileData.append("file", selectedFile);

        const uploadRes = await fetch("/api/admin/materials/upload", {
          method: "POST",
          body: fileData,
        });

        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadJson.error || "File upload failed");
        
        finalUrl = uploadJson.url;
      }

      if (!finalUrl) {
        throw new Error("Please provide a link or upload a file.");
      }

      const res = await fetch("/api/admin/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, url: finalUrl }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to add material");
      }

      router.push("/admin/materials");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Add New Material</h1>
        <Link href="/admin/materials" className="btn btn-outline">Back</Link>
      </div>

      <div className="card glass-panel" style={{ maxWidth: '600px' }}>
        {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', padding: '0.5rem', background: 'rgba(239,68,68,0.1)', borderRadius: '4px' }}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Title</label>
            <input 
              type="text" 
              className="input-field" 
              required 
              value={formData.title || ""}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Description</label>
            <textarea 
              className="input-field" 
              rows={3}
              value={formData.description || ""}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            ></textarea>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Type</label>
            <select 
              className="input-field" 
              value={formData.type || "PDF"}
              onChange={(e) => setFormData({...formData, type: e.target.value})}
            >
              <option value="PDF">PDF</option>
              <option value="VIDEO">Video</option>
              <option value="NOTES">Notes</option>
              <option value="ZIP">ZIP Archive</option>
              <option value="LINK">External Link</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Source Mode</label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="radio" checked={uploadMode === "LINK"} onChange={() => setUploadMode("LINK")} />
                Paste URL
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="radio" checked={uploadMode === "FILE"} onChange={() => setUploadMode("FILE")} />
                Upload File
              </label>
            </div>
          </div>

          {uploadMode === "LINK" ? (
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>File URL / Drive Link / YouTube Link</label>
              <input 
                type="url" 
                className="input-field" 
                required={uploadMode === "LINK"}
                value={formData.url || ""}
                onChange={(e) => setFormData({...formData, url: e.target.value})}
              />
            </div>
          ) : (
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Select File (PDF, MP4, ZIP)</label>
              <input 
                type="file" 
                className="input-field" 
                required={uploadMode === "FILE"}
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                style={{ padding: '0.5rem' }}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
            {loading ? "Saving..." : "Add Material"}
          </button>
        </form>
      </div>
    </div>
  );
}
