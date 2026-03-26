import { useState, useEffect } from "react";
import Topbar from "../components/Topbar";
import { supabase, isSupabaseReady } from "../lib/supabase";
import { sbFetch } from "../lib/useSupabase";

const DEFAULT_KEYS = [
  { key:"clinic_name",         label:"Clinic Name",          placeholder:"Lumière Aesthetics" },
  { key:"clinic_phone",        label:"Phone Number",         placeholder:"+63 917 000 0000" },
  { key:"clinic_email",        label:"Email Address",        placeholder:"hello@lumiere.com" },
  { key:"clinic_address",      label:"Address",              placeholder:"Manila, Philippines" },
  { key:"booking_lead_time",   label:"Booking Lead Time (hrs)", placeholder:"24" },
  { key:"cancellation_policy", label:"Cancellation Policy",  placeholder:"Cancel 24hrs in advance…" },
  { key:"about_text",          label:"About / Welcome Text", placeholder:"Welcome to Lumière…" },
  { key:"facebook_url",        label:"Facebook URL",         placeholder:"https://facebook.com/…" },
  { key:"instagram_url",       label:"Instagram URL",        placeholder:"https://instagram.com/…" },
];

const SCHEDULE_KEYS = [
  { key:"schedule_mon", label:"Monday"    },
  { key:"schedule_tue", label:"Tuesday"   },
  { key:"schedule_wed", label:"Wednesday" },
  { key:"schedule_thu", label:"Thursday"  },
  { key:"schedule_fri", label:"Friday"    },
  { key:"schedule_sat", label:"Saturday"  },
  { key:"schedule_sun", label:"Sunday"    },
];

export default function Settings() {
  const [values,  setValues]  = useState({});
  const [saving,  setSaving]  = useState(false);
  const [saved,   setSaved]   = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseReady) { setLoading(false); return; }
    supabase.from("clinic_settings").select("key,value")
      .then(({ data }) => {
        if (data) {
          const obj = {};
          data.forEach(row => { obj[row.key] = row.value||""; });
          setValues(obj);
        }
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    if (!isSupabaseReady) return;
    setSaving(true); setSaved(false);
    try {
      const upserts = [...DEFAULT_KEYS, ...SCHEDULE_KEYS].map(({ key }) => ({
        key,
        value: values[key]||"",
        updated_at: new Date().toISOString()
      }));
      await sbFetch(supabase.from("clinic_settings").upsert(upserts, { onConflict:"key" }));
      setSaved(true);
      setTimeout(()=>setSaved(false), 3000);
    } finally { setSaving(false); }
  };

  if (loading) return (
    <div><Topbar title="Settings"/>
    <div style={{padding:60,textAlign:"center",color:"var(--text-3)"}}>Loading settings…</div></div>
  );

  return (
    <div>
      <Topbar title="Clinic Settings" actions={
        <button className="btn btn-primary" disabled={saving} onClick={handleSave}>
          {saving ? "Saving…" : saved ? "✓ Saved!" : "Save Changes"}
        </button>
      }/>
      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">Clinic Settings</div>
          <div className="page-subtitle">Manage your clinic information and preferences</div>
        </div>

        {!isSupabaseReady && (
          <div style={{background:"var(--amber-bg)",color:"var(--amber)",padding:"12px 16px",borderRadius:"var(--radius)",marginBottom:20,fontSize:13,fontWeight:500}}>
            ⚠ Supabase is not connected. Settings cannot be saved. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.
          </div>
        )}

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
          {/* Clinic Info */}
          <div className="card">
            <div className="card-header"><div className="card-title">Clinic Information</div></div>
            <div className="card-body">
              <div style={{display:"flex",flexDirection:"column",gap:14}}>
                {DEFAULT_KEYS.slice(0,5).map(({ key, label, placeholder }) => (
                  <div className="form-group" key={key}>
                    <label className="form-label">{label}</label>
                    {key==="cancellation_policy"||key==="about_text" ? (
                      <textarea className="form-textarea" rows={3} value={values[key]||""} placeholder={placeholder}
                        onChange={e=>setValues(v=>({...v,[key]:e.target.value}))}/>
                    ) : (
                      <input className="form-input" value={values[key]||""} placeholder={placeholder}
                        onChange={e=>setValues(v=>({...v,[key]:e.target.value}))}/>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking & Other */}
          <div style={{display:"flex",flexDirection:"column",gap:20}}>
            <div className="card">
              <div className="card-header"><div className="card-title">Booking Settings</div></div>
              <div className="card-body">
                <div style={{display:"flex",flexDirection:"column",gap:14}}>
                  {DEFAULT_KEYS.slice(5,8).map(({ key, label, placeholder }) => (
                    <div className="form-group" key={key}>
                      <label className="form-label">{label}</label>
                      {key==="cancellation_policy"||key==="about_text" ? (
                        <textarea className="form-textarea" rows={3} value={values[key]||""} placeholder={placeholder}
                          onChange={e=>setValues(v=>({...v,[key]:e.target.value}))}/>
                      ) : (
                        <input className="form-input" value={values[key]||""} placeholder={placeholder}
                          onChange={e=>setValues(v=>({...v,[key]:e.target.value}))}/>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">Social Media</div></div>
              <div className="card-body">
                <div style={{display:"flex",flexDirection:"column",gap:14}}>
                  {DEFAULT_KEYS.slice(8).map(({ key, label, placeholder }) => (
                    <div className="form-group" key={key}>
                      <label className="form-label">{label}</label>
                      <input className="form-input" value={values[key]||""} placeholder={placeholder}
                        onChange={e=>setValues(v=>({...v,[key]:e.target.value}))}/>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{marginTop:20,display:"flex",justifyContent:"flex-end"}}>
          <button className="btn btn-primary" style={{minWidth:140}} disabled={saving} onClick={handleSave}>
            {saving ? "Saving…" : saved ? "✓ Saved!" : "Save All Changes"}
          </button>
        </div>

        {/* Schedule editor */}
        <div className="card" style={{marginTop:20}}>
          <div className="card-header">
            <div className="card-title">Weekly Clinic Schedule</div>
            <span style={{fontSize:12,color:"var(--text-3)"}}>Format: HH:MM-HH:MM (e.g. 09:00-18:00) or "closed"</span>
          </div>
          <div className="card-body">
            <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:12}}>
              {SCHEDULE_KEYS.map(({ key, label }) => {
                const val = values[key]||"";
                const isClosed = !val || val==="closed";
                return (
                  <div key={key} style={{textAlign:"center"}}>
                    <div style={{fontSize:12,fontWeight:600,color:"var(--text-2)",marginBottom:8}}>{label}</div>
                    <div style={{marginBottom:8}}>
                      <label style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6,fontSize:12,cursor:"pointer",color:"var(--text-2)"}}>
                        <input type="checkbox" checked={isClosed}
                          onChange={e=>setValues(v=>({...v,[key]:e.target.checked?"closed":"09:00-18:00"}))}
                          style={{width:14,height:14,cursor:"pointer"}}/>
                        Closed
                      </label>
                    </div>
                    {!isClosed && (
                      <input className="form-input" value={val}
                        onChange={e=>setValues(v=>({...v,[key]:e.target.value}))}
                        placeholder="09:00-18:00"
                        style={{textAlign:"center",fontSize:12,padding:"6px 8px"}}/>
                    )}
                    {isClosed && (
                      <div style={{fontSize:12,color:"var(--red)",fontWeight:500,padding:"6px 0"}}>Closed</div>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{marginTop:16,fontSize:12,color:"var(--text-3)",background:"var(--bg)",padding:"10px 14px",borderRadius:"var(--radius)"}}>
              💡 Changes here will immediately reflect on the Calendar page. Use 24-hour format, e.g. <strong>09:00-18:00</strong> for 9AM–6PM.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
