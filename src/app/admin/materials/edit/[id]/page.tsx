"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import styles from "../../../admin.module.css";
import Link from "next/link";

export default function EditMaterial() {
  const router = useRouter();
  const params = useParams();
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "PDF",
    url: "",
  });
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMaterial = async () => {
      try {
        const res = await fetch(`/api/admin/materials/${params.id}`);
        if (!res.ok) throw new Error("Failed to load material");
        const data = await res.json();
        if (data.material) {
          setFormData({
            title: data.material.title,
            description: data.material.description || "",
            type: data.material.type,
            url: data.material.url,
          });
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setFetching(false);
      }
    };

    if (params.id) fetchMaterial();
  }, [params.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/admin/materials/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update material");
      }

      router.push("/admin/materials");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this material?")) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/materials/${params.id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete material");

      router.push("/admin/materials");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (fetching) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Edit Material</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={handleDelete} className="btn btn-outline" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
            Delete Material
          </button>
          <Link href="/admin/materials" className="btn btn-outline">Back</Link>
        </div>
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
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>URL / File Path</label>
            <input 
              type="text" 
              className="input-field" 
              required 
              value={formData.url || ""}
              onChange={(e) => setFormData({...formData, url: e.target.value})}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
            {loading ? "Saving..." : "Update Material"}
          </button>
        </form>
      </div>
    </div>
  );
}
