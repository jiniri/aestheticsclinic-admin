import { useState } from "react";
import { useAdminAuth } from "../context/AdminAuthContext";

export default function LoginPage() {
  const { login, err } = useAdminAuth();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 600)); // simulate request
    login(email, password);
    setLoading(false);
  };

  return (
    <div style={{
      minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center",
      background:"var(--bg)", padding:20,
    }}>
      <div style={{
        background:"white", borderRadius:"var(--radius-lg)", padding:"48px 44px",
        width:"100%", maxWidth:420, border:"1px solid var(--border)",
        boxShadow:"0 8px 40px rgba(0,0,0,0.08)",
      }}>
        {/* Logo */}
        <div style={{textAlign:"center",marginBottom:36}}>
          <div style={{fontFamily:"Cormorant Garamond,serif",fontSize:22,fontWeight:500,color:"var(--deep)"}}>
            Lumière <span style={{color:"var(--gold)",fontStyle:"italic"}}>Admin</span>
          </div>
          <div style={{fontSize:11,letterSpacing:"0.15em",textTransform:"uppercase",color:"var(--text-3)",marginTop:4}}>
            Management Console
          </div>
        </div>

        <div style={{fontSize:18,fontWeight:600,color:"var(--text-1)",marginBottom:6}}>Sign In</div>
        <div style={{fontSize:13,color:"var(--text-3)",marginBottom:28}}>
          Admin access only. Unauthorized access is prohibited.
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" placeholder="admin@lumiere.com"
              value={email} onChange={e=>setEmail(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&handleLogin()}/>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{position:"relative"}}>
              <input className="form-input" type={showPass?"text":"password"} placeholder="Enter password"
                value={password} onChange={e=>setPassword(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&handleLogin()}
                style={{paddingRight:40}}/>
              <button onClick={()=>setShowPass(s=>!s)}
                style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--text-3)",fontSize:14,lineHeight:1}}>
                {showPass?"🙈":"👁"}
              </button>
            </div>
          </div>

          {err && (
            <div style={{background:"var(--red-bg)",border:"1px solid #FADBD8",borderRadius:"var(--radius)",padding:"10px 14px",fontSize:13,color:"var(--red)"}}>
              {err}
            </div>
          )}

          <button className="btn btn-primary" onClick={handleLogin} disabled={loading || !email || !password}
            style={{width:"100%",padding:"11px",justifyContent:"center",marginTop:4,opacity:loading?0.7:1}}>
            {loading ? "Signing in…" : "Sign In →"}
          </button>
        </div>

        {/* Demo credentials hint */}
        <div style={{marginTop:24,padding:"12px 14px",background:"var(--bg)",borderRadius:"var(--radius)",fontSize:12,color:"var(--text-3)"}}>
          <div style={{fontWeight:500,marginBottom:4}}>Demo credentials:</div>
          <div>Email: admin@lumiere.com</div>
          <div>Password: admin123</div>
        </div>
      </div>
    </div>
  );
}
