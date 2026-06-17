# 🎓 EtudEnroll-System : Architecture Microservices Académique

![Java](https://img.shields.io/badge/Java-17-orange?style=for-the-badge&logo=java)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2.5-6DB33F?style=for-the-badge&logo=spring-boot)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql)

**EtudEnroll** est un système complet de gestion d'inscriptions universitaires. Ce projet met en œuvre une architecture distribuée robuste utilisant **Spring Cloud** pour le backend et **React** pour un frontend moderne.

---

## 🏗️ Architecture du Système

Le système repose sur le principe de l'isolation des domaines (Database per Service) et une communication inter-services réactive.

### Flux de données global
```mermaid
graph TD
    %% Frontend
    User((Étudiant)) -->|Interface Web| React[React SPA :5173]
    React -->|Appels REST| Gateway[API Gateway :8080]

    %% Infrastructure
    subgraph "Infrastructure & Discovery"
        Gateway -->|Routage| Eureka[Eureka Registry :8761]
        EnrollS -->|Lookup| Eureka
    end

    %% Microservices
    subgraph "Couche Microservices"
        Gateway -->|Load Balancing| StudentS[Student-Service :8081]
        Gateway -->|Load Balancing| CourseS[Course-Service :8082]
        Gateway -->|Load Balancing| EnrollS[Enrollment-Service :8083]

        EnrollS -.->|Vérif Étudiant| StudentS
        EnrollS -.->|Vérif Cours| CourseS
    end

    %% Bases de données
    subgraph "Couche Données (MySQL)"
        StudentS --- DB_S[(db_student)]
        CourseS --- DB_C[(db_course)]
        EnrollS --- DB_E[(db_enrollment)]
    end

    %% Styles visuels
    style Gateway fill:#f96,stroke:#333,stroke-width:2px
    style Eureka fill:#bbf,stroke:#333
    style EnrollS fill:#afa,stroke:#333,stroke-width:2px
```

# 📁 Structure du Projet

```text
EtudEnroll-System/
├── discovery-server/      # Registre de services Netflix Eureka (Port 8761)
├── api-gateway/           # Point d'entrée unique & Gestion CORS (Port 8080)
├── student-service/       # Microservice Profils & Authentification (Port 8081)
├── course-service/        # Microservice Catalogue des Cours (Port 8082)
├── enrollment-service/    # Orchestrateur métier & Inscriptions (Port 8083)
├── student-frontend/      # Application Frontend React 18 / Vite
└── README.md              # Documentation du projet
```

# 🛠️ Stack Technique

## Backend (Écosystème Spring)

| Composant | Technologie |
|-----------|-------------|
| Service Discovery | Netflix Eureka Server |
| Gateway | Spring Cloud Gateway |
| Communication | WebClient (Spring WebFlux) |
| Persistance | Spring Data JPA / Hibernate |
| Load Balancer | Spring Cloud LoadBalancer |
| Utilitaires | Lombok, Maven |

## Frontend (Écosystème React)

| Composant | Technologie |
|-----------|-------------|
| Framework | React 18 (Vite) |
| Design | Tailwind CSS |
| Icônes | Lucide React |
| Appels API | Axios |
| Dialogues | SweetAlert2 |

# ⚙️ Logique Métier & Contraintes

## 1. Inscription avec Validation Distante

Le service **Enrollment** ne valide pas d'inscription sans avoir interrogé au préalable le **Student-Service** et le **Course-Service** via des appels **WebClient** afin de confirmer l'existence des données.

## 2. Règle de Capacité (Max 3)

- Chaque cours est limité à **3 étudiants**.
- Le Backend bloque toute tentative supplémentaire via `countByCourseId()`.
- Le Frontend affiche un badge violet **"Cours plein"** et désactive le bouton d'inscription.

## 3. Fenêtre d'Annulation (24h)

- Une inscription est annulable uniquement si elle a été effectuée il y a moins de **24 heures**.
- Le système compare `LocalDateTime.now()` avec la date d'inscription.
- Le bouton d'annulation devient un badge **"Verrouillé"** après expiration du délai.

# 🚀 Installation et Démarrage

## 1. Préparation de MySQL

Exécutez le script suivant :

```sql
CREATE DATABASE db_student;
CREATE DATABASE db_course;
CREATE DATABASE db_enrollment;
```

## 2. Ordre de démarrage des services

Lancez les applications dans l'ordre suivant :

1. `discovery-server` (Port 8761) → Attendre le statut **Started**
2. `student-service` (Port 8081)
3. `course-service` (Port 8082)
4. `enrollment-service` (Port 8083)
5. `api-gateway` (Port 8080)

## 3. Lancement du Frontend

```bash
cd student-frontend
npm install
npm run dev
```

# 🔌 Points d'entrée API (Endpoints)

| Méthode | URL via Gateway | Description |
|----------|----------------|-------------|
| GET | `/api/students/login/{cnie}` | Connexion par CNIE |
| GET | `/api/courses` | Liste de tous les cours |
| POST | `/api/enrollments/{sid}/{cid}` | Inscription (Vérification Max 3) |
| GET | `/api/enrollments/counts` | Nombre d'inscrits par cours |
| DELETE | `/api/enrollments/cancel/{id}` | Annulation (si moins de 24h) |

# 👨‍💻 Auteur

**Amine Lamaizi**  
Étudiant en Génie Logiciel

🔗 **GitHub :** https://github.com/LamaiziAmine