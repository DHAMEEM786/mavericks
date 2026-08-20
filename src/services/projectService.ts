import { collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Project, ProjectApplication, ProjectStatus } from "../types";

export const projectService = {
  // Get all projects in DB
  async getAllProjects(): Promise<Project[]> {
    try {
      const snap = await getDocs(collection(db, "projects"));
      const list: Project[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as Project);
      });
      if (list.length > 0) return list;
    } catch (e) {
      console.warn("Firestore getAllProjects note:", e);
    }
    // Fallback static list for local testing
    return JSON.parse(localStorage.getItem("silverhands_projects") || "[]");
  },

  // Create project doc
  async createProject(project: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
    const id = doc(collection(db, "projects")).id;
    const newProj: Project = {
      id,
      ...project,
      createdAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, "projects", id), newProj);
    } catch (e) {
      console.warn("Firestore createProject note:", e);
    }
    const local = JSON.parse(localStorage.getItem("silverhands_projects") || "[]");
    local.push(newProj);
    localStorage.setItem("silverhands_projects", JSON.stringify(local));
    return newProj;
  },

  // Submit Application
  async applyToProject(projectId: string, projectTitle: string, userId: string, userName: string): Promise<ProjectApplication> {
    const id = doc(collection(db, "applications")).id;
    const application: ProjectApplication = {
      id,
      projectId,
      projectTitle,
      userId,
      userName,
      status: 'APPLIED',
      appliedDate: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, "applications", id), application);
      // Update applicants list on project itself
      const projRef = doc(db, "projects", projectId);
      const projSnap = await getDoc(projRef);
      if (projSnap.exists()) {
        const data = projSnap.data() as Project;
        const currentApplicants = data.applicants || [];
        if (!currentApplicants.includes(userId)) {
          await updateDoc(projRef, {
            applicants: [...currentApplicants, userId]
          });
        }
      }
    } catch (e) {
      console.warn("Firestore applyToProject note:", e);
    }

    const localApps = JSON.parse(localStorage.getItem("silverhands_applications") || "[]");
    localApps.push(application);
    localStorage.setItem("silverhands_applications", JSON.stringify(localApps));

    // Update local projects applicant count
    const localProjs = JSON.parse(localStorage.getItem("silverhands_projects") || "[]") as Project[];
    const index = localProjs.findIndex(p => p.id === projectId);
    if (index !== -1) {
      const applicants = localProjs[index].applicants || [];
      if (!applicants.includes(userId)) {
        localProjs[index].applicants = [...applicants, userId];
        localStorage.setItem("silverhands_projects", JSON.stringify(localProjs));
      }
    }

    return application;
  },

  // Get user applications
  async getUserApplications(userId: string): Promise<ProjectApplication[]> {
    try {
      const q = query(collection(db, "applications"), where("userId", "==", userId));
      const snap = await getDocs(q);
      const list: ProjectApplication[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as ProjectApplication);
      });
      if (list.length > 0) return list;
    } catch (e) {
      console.warn("Firestore getUserApplications note:", e);
    }
    const local = JSON.parse(localStorage.getItem("silverhands_applications") || "[]") as ProjectApplication[];
    return local.filter(a => a.userId === userId);
  },

  // Withdraw Application
  async withdrawApplication(applicationId: string): Promise<void> {
    try {
      const appRef = doc(db, "applications", applicationId);
      const appSnap = await getDoc(appRef);
      if (appSnap.exists()) {
        const app = appSnap.data() as ProjectApplication;
        await updateDoc(appRef, { status: 'CANCELLED' });
        // Also remove or update status on project
        const projRef = doc(db, "projects", app.projectId);
        const projSnap = await getDoc(projRef);
        if (projSnap.exists()) {
          const p = projSnap.data() as Project;
          if (p.selectedWorker === app.userId) {
            await updateDoc(projRef, { status: 'OPEN', selectedWorker: '' });
          }
        }
      }
    } catch (e) {
      console.warn("Firestore withdrawApplication note:", e);
    }
    const local = JSON.parse(localStorage.getItem("silverhands_applications") || "[]") as ProjectApplication[];
    const idx = local.findIndex(a => a.id === applicationId);
    if (idx !== -1) {
      local[idx].status = 'CANCELLED';
      localStorage.setItem("silverhands_applications", JSON.stringify(local));
    }
  },

  // Pick worker for project
  async selectWorker(projectId: string, userId: string, applicationId: string): Promise<void> {
    try {
      await updateDoc(doc(db, "projects", projectId), {
        status: 'SELECTED',
        selectedWorker: userId
      });
      await updateDoc(doc(db, "applications", applicationId), {
        status: 'SELECTED'
      });
    } catch (e) {
      console.warn("Firestore selectWorker note:", e);
    }
    
    // Local Update
    const projs = JSON.parse(localStorage.getItem("silverhands_projects") || "[]") as Project[];
    const idx = projs.findIndex(p => p.id === projectId);
    if (idx !== -1) {
      projs[idx].status = 'SELECTED';
      projs[idx].selectedWorker = userId;
      localStorage.setItem("silverhands_projects", JSON.stringify(projs));
    }

    const apps = JSON.parse(localStorage.getItem("silverhands_applications") || "[]") as ProjectApplication[];
    const appIdx = apps.findIndex(a => a.id === applicationId);
    if (appIdx !== -1) {
      apps[appIdx].status = 'SELECTED';
      localStorage.setItem("silverhands_applications", JSON.stringify(apps));
    }
  },

  // Complete Project
  async completeProject(projectId: string, applicationId: string): Promise<void> {
    try {
      await updateDoc(doc(db, "projects", projectId), {
        status: 'COMPLETED'
      });
      await updateDoc(doc(db, "applications", applicationId), {
        status: 'COMPLETED'
      });
    } catch (e) {
      console.warn("Firestore completeProject note:", e);
    }

    // Local Update
    const projs = JSON.parse(localStorage.getItem("silverhands_projects") || "[]") as Project[];
    const idx = projs.findIndex(p => p.id === projectId);
    if (idx !== -1) {
      projs[idx].status = 'COMPLETED';
      localStorage.setItem("silverhands_projects", JSON.stringify(projs));
    }

    const apps = JSON.parse(localStorage.getItem("silverhands_applications") || "[]") as ProjectApplication[];
    const appIdx = apps.findIndex(a => a.id === applicationId);
    if (appIdx !== -1) {
      apps[appIdx].status = 'COMPLETED';
      localStorage.setItem("silverhands_applications", JSON.stringify(apps));
    }
  }
};
