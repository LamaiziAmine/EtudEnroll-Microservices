import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, User, LogOut, CheckCircle, Trash2, ShieldCheck, Users, Search, Filter } from 'lucide-react';
import Swal from 'sweetalert2'; // Bibliothèque pour les boîtes de dialogue élégantes
import './App.css';

const API_BASE = "http://localhost:8080/api";

function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('student')));
  const [view, setView] = useState('all-courses');
  const [isRegistering, setIsRegistering] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  
  const [courses, setCourses] = useState([]);
  const [myEnrollments, setMyEnrollments] = useState([]);
  const [enrollmentCounts, setEnrollmentCounts] = useState({});
  const [formData, setFormData] = useState({ cnie: '', firstName: '', lastName: '', email: '' });

  useEffect(() => {
    if (user) {
      fetchCourses();
      fetchMyEnrollments();
      fetchEnrollmentCounts();
    }
  }, [user]);

  const fetchCourses = () => axios.get(`${API_BASE}/courses`).then(r => setCourses(r.data));
  const fetchMyEnrollments = () => axios.get(`${API_BASE}/enrollments/dashboard/${user.id}`).then(r => setMyEnrollments(r.data));
  const fetchEnrollmentCounts = () => axios.get(`${API_BASE}/enrollments/counts`).then(r => setEnrollmentCounts(r.data));

  // --- LOGIC DIALOGUES ---
  const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true
  });

  const handleLogin = async () => {
    try {
      const res = await axios.get(`${API_BASE}/students/login/${formData.cnie}`);
      if(res.data) {
        setUser(res.data);
        localStorage.setItem('student', JSON.stringify(res.data));
        Toast.fire({ icon: 'success', title: `Bienvenue, ${res.data.firstName} !` });
      } else {
        Swal.fire({ icon: 'error', title: 'Erreur', text: 'CNIE introuvable dans notre base.', confirmButtonColor: '#2563eb' });
      }
    } catch (e) { 
      Swal.fire({ icon: 'error', title: 'Oups...', text: 'Impossible de contacter le serveur.', confirmButtonColor: '#2563eb' });
    }
  };

  const handleRegister = async () => {
    try {
      await axios.post(`${API_BASE}/students`, formData);
      Swal.fire({
        icon: 'success',
        title: 'Compte créé !',
        text: 'Vous pouvez maintenant vous connecter avec votre CNIE.',
        confirmButtonColor: '#2563eb'
      });
      setIsRegistering(false);
    } catch (e) { 
        Swal.fire({ icon: 'error', title: 'Erreur', text: 'Données invalides ou serveur hors ligne.' });
    }
  };

  const enroll = async (courseId) => {
    try {
      const res = await axios.post(`${API_BASE}/enrollments/${user.id}/${courseId}`);
      if (res.data.includes("réussie")) {
        Swal.fire({ icon: 'success', title: 'Inscrit !', text: res.data, confirmButtonColor: '#10b981' });
      } else {
        Swal.fire({ icon: 'warning', title: 'Attention', text: res.data, confirmButtonColor: '#8b5cf6' });
      }
      fetchMyEnrollments();
      fetchEnrollmentCounts();
    } catch (e) { 
        Swal.fire({ icon: 'error', title: 'Erreur', text: "L'inscription a échoué." });
    }
  };

  const cancel = async (enrollId) => {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: "Cette action annulera votre place dans ce cours.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Oui, annuler !',
      cancelButtonText: 'Non, garder'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await axios.delete(`${API_BASE}/enrollments/cancel/${enrollId}`);
          Swal.fire({ icon: 'success', title: 'Annulé', text: res.data });
          fetchMyEnrollments();
          fetchEnrollmentCounts();
        } catch (e) { 
            Swal.fire({ icon: 'error', title: 'Erreur', text: "L'annulation a échoué." });
        }
      }
    });
  };

  // --- FILTRAGE ---
  const filteredCourses = courses.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const count = enrollmentCounts[c.id] || enrollmentCounts[c.id.toString()] || 0;
    const isFull = count >= 3;
    let matchesStatus = true;
    if (statusFilter === "available") matchesStatus = !isFull;
    if (statusFilter === "full") matchesStatus = isFull;
    return matchesSearch && matchesStatus;
  });

  const renderCourseButton = (course) => {
    const isAlreadyEnrolled = myEnrollments.some(e => e.courseName === course.title);
    const count = enrollmentCounts[course.id] || enrollmentCounts[course.id.toString()] || 0;
    const isFull = count >= 3;

    if (isAlreadyEnrolled) {
      return <button className="btn-enrolled" disabled><CheckCircle size={18} style={{marginRight: '8px'}}/> Déjà inscrit</button>;
    }
    if (isFull) {
      return <button className="btn-full" disabled>Cours plein</button>;
    }
    return <button className="primary" style={{marginTop:'1rem'}} onClick={() => enroll(course.id)}>S'inscrire maintenant</button>;
  };

  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2 style={{textAlign:'center', marginBottom: '1.5rem'}}>{isRegistering ? "Créer un compte" : "Connexion"}</h2>
          <div className="form-group">
            <label>CNIE</label>
            <input placeholder="Ex: CD2387" value={formData.cnie} onChange={e => setFormData({...formData, cnie: e.target.value})} />
          </div>
          {isRegistering && (
            <>
              <div className="form-group"><label>Prénom</label><input placeholder="Prénom" onChange={e => setFormData({...formData, firstName: e.target.value})} /></div>
              <div className="form-group"><label>Nom</label><input placeholder="Nom" onChange={e => setFormData({...formData, lastName: e.target.value})} /></div>
              <div className="form-group"><label>Email</label><input placeholder="Email" onChange={e => setFormData({...formData, email: e.target.value})} /></div>
            </>
          )}
          <button className="primary" onClick={isRegistering ? handleRegister : handleLogin} style={{marginTop: '1rem'}}>
            {isRegistering ? "S'enregistrer" : "Se connecter"}
          </button>
          <p style={{textAlign:'center', cursor:'pointer', color:'#2563eb', fontSize:'0.9rem', marginTop:'1.5rem'}} 
             onClick={() => {setIsRegistering(!isRegistering); setSearchTerm("");}}>
            {isRegistering ? "Déjà un compte ? Se connecter" : "Nouveau ? Créer un compte"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <nav>
        <div className="logo">🎓 EduEnroll</div>
        <div className="nav-links">
          <button className={view === 'all-courses' ? 'active' : ''} onClick={() => setView('all-courses')}><BookOpen size={18} style={{verticalAlign:'middle', marginRight:'5px'}}/> Tous les cours</button>
          <button className={view === 'my-courses' ? 'active' : ''} onClick={() => setView('my-courses')}><User size={18} style={{verticalAlign:'middle', marginRight:'5px'}}/> Mes Inscriptions</button>
          <button onClick={() => {localStorage.clear(); window.location.reload();}} style={{color: '#ef4444'}}><LogOut size={18} /></button>
        </div>
      </nav>

      <div style={{padding:'2rem 5%'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'1rem', marginBottom: '2rem'}}>
            <h1>Bonjour, {user.firstName} 👋</h1>
            {view === 'all-courses' && (
                <div style={{display:'flex', gap:'1rem', alignItems:'center'}}>
                    <div style={{position:'relative', width:'300px'}}>
                        <Search size={18} style={{position:'absolute', left:'12px', top:'12px', color:'#94a3b8'}} />
                        <input type="text" placeholder="Rechercher..." className="search-input" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{paddingLeft:'2.8rem', margin:0, borderRadius: '12px'}}/>
                    </div>
                    <div style={{position:'relative'}}>
                        <Filter size={16} style={{position:'absolute', left:'12px', top:'12px', color:'#94a3b8'}} />
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select" style={{paddingLeft:'2.5rem', borderRadius: '12px', cursor:'pointer'}}>
                            <option value="all">Tous les cours</option>
                            <option value="available">Disponibles</option>
                            <option value="full">Complets (Pleins)</option>
                        </select>
                    </div>
                </div>
            )}
        </div>

        {view === 'all-courses' ? (
          <div className="grid">
            {filteredCourses.length > 0 ? filteredCourses.map(c => {
                const count = enrollmentCounts[c.id] || enrollmentCounts[c.id.toString()] || 0;
                return (
                  <div key={c.id} className="course-card">
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                      <span className="badge">{c.credits} Credits</span>
                      <span className={`occupancy ${count >= 3 ? 'full' : ''}`}><Users size={14} style={{marginRight: '4px', verticalAlign:'middle'}}/> {count}/3 étudiants</span>
                    </div>
                    <h3 style={{marginTop:'1.2rem'}}>{c.title}</h3>
                    <p style={{minHeight: '45px'}}>{c.description}</p>
                    <div style={{marginTop:'1.5rem'}}>{renderCourseButton(c)}</div>
                  </div>
                );
            }) : (
                <div style={{gridColumn: '1/-1', textAlign:'center', padding: '4rem'}}><Search size={48} style={{color: '#cbd5e1', marginBottom: '1rem'}} /><p style={{color: '#64748b', fontSize: '1.1rem'}}>Aucun résultat ne correspond.</p></div>
            )}
          </div>
        ) : (
          <div className="table-container shadow">
            <table>
                <thead><tr><th>Cours</th><th>Date d'inscription</th><th style={{textAlign:'right'}}>Actions</th></tr></thead>
                <tbody>
                {myEnrollments.length > 0 ? myEnrollments.map(e => (
                    <tr key={e.enrollmentId}>
                    <td style={{fontWeight:600}}>{e.courseName}</td>
                    <td>{new Date(e.date).toLocaleString()}</td>
                    <td style={{textAlign:'right'}}>
                    {e.deletable ? (
                        <button className="btn-cancel" onClick={() => cancel(e.enrollmentId)}><Trash2 size={16} style={{marginRight: '5px'}}/> Annuler</button>
                    ) : (
                        <span className="locked-status"><ShieldCheck size={14} style={{marginRight: '4px'}}/> Verrouillé ({'>'}24h)</span>
                    )}
                    </td>
                    </tr>
                )) : (<tr><td colSpan="3" style={{textAlign:'center', padding:'3rem', color:'#94a3b8'}}>Aucune inscription.</td></tr>)}
                </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;