# 🎓 StudEnroll - Système de Gestion d'Inscriptions (Microservices)

Ce projet est une application de gestion d'inscriptions d'étudiants à des cours, utilisant une architecture **Microservices** avec **Spring Boot** et un frontend en **React**.

## 🏗️ Architecture
- **Infrastructure :** Spring Cloud Gateway, Netflix Eureka.
- **Services :** Student Service, Course Service, Enrollment Service.
- **Base de données :** MySQL (Database per Service).
- **Communication :** WebClient (synchrone), Load Balancing.

## 🚀 Comment lancer le projet ?
1. Lancer **Eureka Server** (Port 8761).
2. Lancer les microservices **Student**, **Course**, et **Enrollment**.
3. Lancer l'**API Gateway** (Port 8080).
4. Lancer le **Frontend** (`npm start`).

## 🛠️ Fonctionnalités
- Authentification par CNIE.
- Consultation et recherche de cours.
- Règle métier : Maximum 3 étudiants par cours.
- Règle métier : Annulation possible uniquement sous 24h.