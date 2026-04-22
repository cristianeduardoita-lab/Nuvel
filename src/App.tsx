/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  ClipboardCopy,
  Download,
  FileText,
  History,
  Layout,
  Mail,
  Moon,
  Settings,
  Smartphone,
  Sparkles,
  Sun,
  Sunrise,
  Utensils,
  ShieldCheck,
  Zap,
  FileCheck,
  Loader2,
  AlertCircle,
  ArrowRight,
  LogIn,
  ChevronRight,
  User,
  Lock,
  LogOut,
  Users,
  Calendar,
  Search,
  Plus,
  TrendingUp,
  Clock,
  Camera,
  MoreVertical,
  Edit3,
  ChevronLeft,
  Filter,
  CreditCard,
  Check,
  Menu,
  X,
  XCircle,
  Printer,
  Info,
  Stethoscope,
  BarChart3,
  Share2,
  Trash2,
  ChevronDown,
  MessageCircle,
  CalendarDays,
  List,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Copy,
  RefreshCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GoogleGenAI, Type } from "@google/genai";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CalendarView = ({
  appointments,
  setSelectedPatient,
  setAppTab,
  setShowAppointmentForm,
  deleteAppointment,
  updateAppointment,
}: {
  appointments: Appointment[];
  setSelectedPatient: (p: Patient | null) => void;
  setAppTab: (t: AppTab) => void;
  setShowAppointmentForm: (s: boolean) => void;
  deleteAppointment: (id: string) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
}) => {
  const [view, setView] = useState<"week" | "day">("week");
  const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const hours = Array.from({ length: 13 }, (_, i) => i + 8); // 8 AM to 8 PM

  // Get current week dates
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(
    today.getDate() - (today.getDay() === 0 ? 6 : today.getDay() - 1),
  );

  const weekDates = days.map((_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d.toISOString().split("T")[0];
  });

  return (
    <div className="bg-nuvel-surface rounded-[12px] border border-nuvel-border shadow-[0_2px_12px_rgba(44,74,44,0.08)] overflow-hidden flex flex-col h-[750px]">
      <div className="p-6 border-b border-nuvel-border flex justify-between items-center bg-[#f7f3ec]">
        <div className="flex items-center gap-4">
          <div className="flex bg-[#ffffff] p-1 rounded-[8px] border border-nuvel-border">
            <button
              onClick={() => setView("week")}
              className={cn(
                "px-4 py-2 rounded-[6px] text-[11px] font-medium transition-all",
                view === "week"
                  ? "bg-[#f0f5f0] text-nuvel-green-dark"
                  : "text-[#6a7a6a] hover:text-[#2c4a2c]",
              )}
            >
              Semana
            </button>
            <button
              onClick={() => setView("day")}
              className={cn(
                "px-4 py-2 rounded-[6px] text-[11px] font-medium transition-all",
                view === "day"
                  ? "bg-[#f0f5f0] text-nuvel-green-dark"
                  : "text-[#6a7a6a] hover:text-[#2c4a2c]",
              )}
            >
              Día
            </button>
          </div>
          <h3 className="text-[14px] font-medium text-nuvel-green-dark">
            {new Date(weekDates[0]).toLocaleDateString("es-ES", {
              month: "long",
              year: "numeric",
            })}
          </h3>
        </div>
        <button
          onClick={() => setShowAppointmentForm(true)}
          className="bg-nuvel-green text-[#f5f0e8] px-4 py-2 rounded-[8px] text-[12px] font-medium flex items-center gap-2 hover:opacity-90 transition-all"
        >
          <Plus className="w-4 h-4" /> Nueva cita
        </button>
      </div>

      <div className="flex-grow overflow-auto p-4 sm:p-6 no-scrollbar relative">
        <div className="min-w-[1000px]">
          <div className="grid grid-cols-8 gap-0 mb-4 sticky top-0 bg-nuvel-surface z-20 pb-4">
            <div className="col-span-1"></div>
            {days.map((day, i) => (
              <div key={i} className="text-center border-l border-nuvel-border">
                <p className="text-[11px] font-medium text-nuvel-muted mb-1">
                  {day}
                </p>
                <p
                  className={cn(
                    "text-[16px] font-medium w-9 h-9 rounded-[8px] flex items-center justify-center mx-auto transition-all",
                    weekDates[i] === today.toISOString().split("T")[0]
                      ? "bg-[#f5f0e8] text-nuvel-green-dark border border-nuvel-border"
                      : "text-nuvel-text hover:bg-[#f7f3ec]",
                  )}
                >
                  {new Date(weekDates[i]).getDate()}
                </p>
              </div>
            ))}
          </div>

          <div className="relative">
            {hours.map((hour) => (
              <div
                key={hour}
                className="grid grid-cols-8 gap-0 border-t border-nuvel-border"
              >
                <div className="py-12 text-right pr-6 flex flex-col justify-start">
                  <span className="text-[12px] font-medium text-nuvel-muted tracking-tight">
                    {hour}:00
                  </span>
                  <span className="text-[10px] font-medium text-[#bac1c2]">
                    {hour >= 12 ? "pm" : "am"}
                  </span>
                </div>
                {days.map((_, dayIdx) => {
                  const date = weekDates[dayIdx];
                  const appsAtHour = appointments.filter((a) => {
                    if (a.date !== date) return false;
                    const [hStr] = a.time.split(":");
                    let appHour = parseInt(hStr);
                    const isPM = a.time.toUpperCase().includes("PM");
                    if (isPM && appHour !== 12) appHour += 12;
                    if (!isPM && appHour === 12) appHour = 0;
                    return appHour === hour;
                  });

                  return (
                    <div
                      key={dayIdx}
                      className="relative group/slot border-l border-nuvel-border-soft min-h-[120px] hover:bg-[#f7f3ec] transition-colors"
                    >
                      {appsAtHour.map((app) => (
                        <motion.div
                          key={app.id}
                          layoutId={app.id}
                          className={cn(
                            "absolute inset-x-1 top-1 p-3 rounded-[10px] border cursor-pointer hover:shadow-sm transition-all z-10 overflow-hidden group/card",
                            app.status === "Confirmada"
                              ? "bg-nuvel-green-bg border-nuvel-green-light"
                              : "bg-[#fef3e8] border-[#e8d8c8]",
                          )}
                          onClick={() => {
                            setSelectedPatient(null); // Will trigger patient search by name in a real app
                            setAppTab("agenda");
                          }}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <p className="text-[12px] font-medium text-nuvel-green-dark truncate leading-none">
                              {app.patientName}
                            </p>
                            <div className="flex gap-1 opacity-0 group-hover/card:opacity-100 transition-opacity">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteAppointment(app.id);
                                }}
                                className="text-red-400 hover:text-red-600"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <p className="text-[10px] font-medium text-nuvel-muted mb-2 line-clamp-1">
                            {app.type}
                          </p>
                          <div className="flex items-center gap-1">
                            <div
                              className={cn(
                                "w-1.5 h-1.5 rounded-full",
                                app.status === "Confirmada"
                                  ? "bg-nuvel-green"
                                  : "bg-[#8a5a1a]",
                              )}
                            />
                            <span className="text-[9px] font-medium text-nuvel-muted">
                              {app.status}
                            </span>
                          </div>
                        </motion.div>
                      ))}
                      {appsAtHour.length === 0 && (
                        <button
                          onClick={() => setShowAppointmentForm(true)}
                          className="absolute inset-0 opacity-0 group-hover/slot:opacity-100 flex items-center justify-center transition-all bg-[#ffffff]/10"
                        >
                          <div className="w-8 h-8 rounded-full bg-[#f0f5f0] flex items-center justify-center text-[#3d6b3d]">
                            <Plus className="w-4 h-4" />
                          </div>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
interface Meal {
  type: string;
  time: string;
  icon: string;
  items: string[];
}

interface StructuredPlan {
  title: string;
  patientInfo: {
    objective: string;
    restrictions: string;
    allergies?: string;
    avoidedFoods?: string;
  };
  meals: Meal[];
  snacks: {
    items: string[];
  };
  observations?: string;
}

interface PatientMetric {
  date: string;
  weight?: number;
  fatPercentage?: number;
  musclePercentage?: number;
  waist?: number;
  hip?: number;
}

interface Patient {
  id: string;
  name: string;
  objective: string;
  status: "Activo" | "En pausa" | "Finalizado";
  lastAppointment: string;
  nextAppointment: string;
  restrictions: string;
  allergies?: string;
  avoidedFoods?: string;
  preferences?: string;
  notes: string;
  email: string;
  phone: string;
  age: number | string;
  weight: string;
  height: string;
  fatPercentage?: string;
  isApproxHeight?: boolean;
  isApproxWeight?: boolean;
  isApproxFat?: boolean;
  isApproxAge?: boolean;
  specialty?: string;
  progress: PatientMetric[];
  history: { date: string; type: string; notes: string }[];
  plans: PlanHistoryItem[];
}

interface Appointment {
  id: string;
  patientName: string;
  patientPhone?: string;
  time: string;
  date: string;
  type: "Consulta inicial" | "Seguimiento" | "Ajuste de plan" | "Prospecto";
  status: "Confirmada" | "Pendiente" | "Cancelada";
  isProspect?: boolean;
}

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

interface BrandSettings {
  logoUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  clinicianName: string;
}

interface ActivityItem {
  id: string;
  type: "appointment" | "plan" | "patient";
  title: string;
  description: string;
  time: string;
}

interface PlanHistoryItem {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  content: StructuredPlan;
  status: "borrador" | "enviado";
}

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface Prospect {
  id: string;
  name: string;
  email: string;
  phone: string;
  objective: string;
  weight: string;
  height?: string;
  age?: string;
  fatPercentage?: string;
  appointmentType: "Presencial" | "En línea";
  message: string;
  requestDate: string;
  suggestedTime: string;
  suggestedDate: string;
  status:
    | "Nuevo"
    | "Pendiente"
    | "Confirmado"
    | "Descartado"
    | "Reagendación enviada";
}

type View = "landing" | "login" | "app" | "public-landing";
type AppTab =
  | "dashboard"
  | "clients"
  | "agenda"
  | "plans"
  | "settings"
  | "client-profile"
  | "prospects";

// Mock Data
const MOCK_PATIENTS: Patient[] = [
  {
    id: "1",
    name: "María López",
    objective: "Pérdida de grasa corporal",
    status: "Activo",
    lastAppointment: "2024-03-20",
    nextAppointment: "2024-05-12",
    restrictions: "Sin gluten, intolerancia a la lactosa",
    allergies: "Nueces, Mariscos",
    avoidedFoods: "Brócoli, Coliflor (distensión)",
    preferences: "Alta en proteínas, prefiere pollo sobre carne roja",
    notes:
      "Paciente con buena adherencia, requiere opciones de snacks prácticos.",
    email: "m.lopez@email.com",
    phone: "+52 55 1234 5678",
    age: 28,
    weight: "68 kg",
    height: "1.65 m",
    progress: [
      { date: "2024-01-15", weight: 72 },
      { date: "2024-02-15", weight: 70 },
      { date: "2024-03-20", weight: 68 },
    ],
    history: [
      {
        date: "2024-03-20",
        type: "Seguimiento",
        notes: "Bajó 2kg de grasa corporal.",
      },
      {
        date: "2024-02-15",
        type: "Seguimiento",
        notes: "Ajuste de macros por actividad física.",
      },
      {
        date: "2024-01-15",
        type: "Consulta inicial",
        notes: "Inicio de plan hipocalórico.",
      },
    ],
    plans: [],
  },
  {
    id: "2",
    name: "Carlos Ruiz",
    objective: "Hipertrofia muscular",
    status: "Activo",
    lastAppointment: "2024-03-25",
    nextAppointment: "2024-05-15",
    restrictions: "Ninguna",
    notes:
      "Entrena 5 veces por semana, enfoque en superávit calórico controlado.",
    email: "carlos.ruiz@email.com",
    phone: "+52 55 8765 4321",
    age: 32,
    weight: "75 kg",
    height: "1.80 m",
    progress: [
      { date: "2024-02-01", weight: 73 },
      { date: "2024-03-25", weight: 75 },
    ],
    history: [
      {
        date: "2024-03-25",
        type: "Seguimiento",
        notes: "Aumento de fuerza en ejercicios básicos.",
      },
      {
        date: "2024-02-01",
        type: "Consulta inicial",
        notes: "Evaluación física completa.",
      },
    ],
    plans: [],
  },
  {
    id: "3",
    name: "Elena Martínez",
    objective: "Control de diabetes tipo 2",
    status: "Activo",
    lastAppointment: "2024-03-28",
    nextAppointment: "2024-04-15",
    restrictions: "Bajo índice glucémico",
    notes: "Requiere monitoreo constante de glucosa post-prandial.",
    email: "elena.mtz@email.com",
    phone: "+52 55 1122 3344",
    age: 45,
    weight: "82 kg",
    height: "1.60 m",
    progress: [{ date: "2024-03-28", weight: 82 }],
    history: [
      {
        date: "2024-03-28",
        type: "Consulta inicial",
        notes: "Educación en conteo de carbohidratos.",
      },
    ],
    plans: [],
  },
];

const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: "1",
    patientName: "María López",
    time: "09:00 AM",
    date: "2024-04-08",
    type: "Seguimiento",
    status: "Confirmada",
  },
  {
    id: "2",
    patientName: "Roberto Sosa",
    time: "11:00 AM",
    date: "2024-04-08",
    type: "Consulta inicial",
    status: "Pendiente",
  },
  {
    id: "3",
    patientName: "Lucía Méndez",
    time: "01:00 PM",
    date: "2024-04-08",
    type: "Ajuste de plan",
    status: "Confirmada",
  },
  {
    id: "4",
    patientName: "Carlos Ruiz",
    time: "10:00 AM",
    date: "2024-05-15",
    type: "Seguimiento",
    status: "Confirmada",
  },
];

const MOCK_TASKS: Task[] = [
  { id: "1", title: "Revisar analíticas de María López", completed: false },
  { id: "2", title: "Enviar recordatorio a Roberto Sosa", completed: true },
  {
    id: "3",
    title: "Actualizar guía de suplementación proteica",
    completed: false,
  },
];

const MOCK_ACTIVITY: ActivityItem[] = [
  {
    id: "1",
    type: "plan",
    title: "Plan Estructurado",
    description: "María López - Pérdida de grasa",
    time: "Hace 2 horas",
  },
  {
    id: "2",
    type: "appointment",
    title: "Cita Registrada",
    description: "Carlos Ruiz - Seguimiento",
    time: "Hace 5 horas",
  },
  {
    id: "3",
    type: "patient",
    title: "Nuevo Paciente",
    description: "Lucía Méndez se ha unido",
    time: "Ayer",
  },
];

interface PlanSummary {
  id: string;
  patientName: string;
  date: string;
  status: "Enviado" | "Borrador";
}

const MOCK_PLANS: PlanSummary[] = [
  { id: "1", patientName: "Ana García", date: "2024-03-20", status: "Enviado" },
  {
    id: "2",
    patientName: "Carlos Rodríguez",
    date: "2024-03-25",
    status: "Enviado",
  },
  {
    id: "3",
    patientName: "Elena Martínez",
    date: "2024-03-28",
    status: "Borrador",
  },
];

const MOCK_PROSPECTS: Prospect[] = [
  {
    id: "p1",
    name: "Juan Pérez",
    email: "juan.perez@gmail.com",
    phone: "55 1234 5678",
    objective: "Bajar de peso y tallas",
    weight: "95 kg",
    fatPercentage: "30%",
    appointmentType: "Presencial",
    message: "Hola, me interesa agendar una cita para valoración inicial.",
    requestDate: "2024-04-01",
    suggestedTime: "10:00 AM",
    suggestedDate: "2024-04-10",
    status: "Nuevo",
  },
  {
    id: "p2",
    name: "Sofia García",
    email: "sofia.g@outlook.com",
    phone: "55 8765 4321",
    objective: "Ganancia de masa muscular",
    weight: "55 kg",
    appointmentType: "En línea",
    message: "Busco un plan para complementar mi entrenamiento en el gimnasio.",
    requestDate: "2024-04-02",
    suggestedTime: "04:00 PM",
    suggestedDate: "2024-04-11",
    status: "Pendiente",
  },
];

// Gemini Service
const genAI = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "TU_API_KEY_AQUI",
});

const SYSTEM_INSTRUCTION = `Eres un asistente experto en nutrición clínica. Tu tarea es recibir planes alimenticios desordenados o informales y estructurarlos en un formato profesional y claro para el paciente. 
Debes identificar las comidas principales (Desayuno, Comida, Cena) y Snacks. 
Asigna horarios lógicos si no se proporcionan (ej: Desayuno 08:00 AM, Comida 02:00 PM, Cena 08:00 PM).
Asocia un icono de Lucide React a cada comida (sunrise para desayuno, sun para comida, moon para cena, utensils para snacks).
Responde exclusivamente en formato JSON siguiendo este esquema:
{
  "title": "Plan Nutricional Personalizado",
  "patientInfo": { "objective": "...", "restrictions": "..." },
  "meals": [
    { "type": "Desayuno", "time": "08:00 AM", "icon": "sunrise", "items": ["item 1", "item 2"] },
    ...
  ],
  "snacks": { "items": ["snack 1", "snack 2"] }
}`;

// --- Components ---

const PatientDrawer = ({
  isOpen,
  onClose,
  step,
  setStep,
  data,
  setData,
  onSave,
  errors,
  setErrors,
}: {
  isOpen: boolean;
  onClose: () => void;
  step: 1 | 2 | 3;
  setStep: (s: 1 | 2 | 3) => void;
  data: any;
  setData: (d: any) => void;
  onSave: () => void;
  errors: Record<string, boolean>;
  setErrors: (e: Record<string, boolean>) => void;
}) => {
  const steps = [
    { id: 1, label: "Datos" },
    { id: 2, label: "Clínico" },
    { id: 3, label: "Contacto" },
  ];

  const handleNext = () => {
    const newErrors: Record<string, boolean> = {};
    if (step === 1) {
      if (!data.name) newErrors.name = true;
    } else if (step === 2) {
      if (!data.weight) newErrors.weight = true;
      if (!data.height) newErrors.height = true;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    if (step < 3) setStep((step + 1) as 1 | 2 | 3);
  };

  const handleBack = () => {
    if (step > 1) setStep((step - 1) as 1 | 2 | 3);
  };

  const calculateIMC = () => {
    const weight = parseFloat(data.weight);
    const height = parseFloat(data.height);
    if (weight && height) {
      const imc = weight / (height * height);
      return imc.toFixed(1);
    }
    return null;
  };

  const getIMCStatus = (imc: number) => {
    if (imc < 18.5) return { label: "Bajo peso", color: "text-blue-600" };
    if (imc <= 24.9) return { label: "Normal", color: "text-green-600" };
    if (imc <= 29.9) return { label: "Sobrepeso", color: "text-orange-500" };
    return { label: "Obesidad", color: "text-red-500" };
  };

  const imcValue = calculateIMC();
  const imcStatus = imcValue ? getIMCStatus(parseFloat(imcValue)) : null;

  const restrictionsOptions = [
    "Sin gluten",
    "Sin lactosa",
    "Diabetes T2",
    "Hipertensión",
    "Vegano",
    "Vegetariano",
    "Sin azúcar",
    "Renal",
    "Celíaco",
  ];

  const toggleRestriction = (r: string) => {
    const current = [...data.restrictions];
    if (current.includes(r)) {
      setData({ ...data, restrictions: current.filter((item) => item !== r) });
    } else {
      setData({ ...data, restrictions: [...current, r] });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <div
            className="fixed inset-0 bg-[#2c4a2c]/20 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: 440 }}
            animate={{ x: 0 }}
            exit={{ x: 440 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed top-0 right-0 bottom-0 w-full md:w-[440px] bg-white border-l border-[#e8e2d8] shadow-[-4px_0_24px_rgba(44,74,44,0.10)] z-[60] flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-bottom border-[#f0ece4] flex justify-between items-center border-b-[0.5px]">
              <h2 className="font-serif text-[16px] text-[#2c4a2c]">
                Nuevo paciente
              </h2>
              <button
                onClick={onClose}
                className="w-7 h-7 bg-[#f7f3ec] rounded-[6px] border border-[#e8e2d8] flex items-center justify-center text-[#9aaa9a] hover:text-[#2c4a2c] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Steps Bar */}
            <div className="px-6 py-3 border-bottom border-[#f0ece4] border-b-[0.5px] flex gap-2 items-center">
              {steps.map((s, idx) => (
                <React.Fragment key={s.id}>
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-medium transition-all",
                        step > s.id
                          ? "bg-[#3d6b3d] text-[#f5f0e8]"
                          : step === s.id
                            ? "bg-[#2c4a2c] text-[#f5f0e8]"
                            : "bg-[#f0ece4] text-[#9aaa9a]",
                      )}
                    >
                      {step > s.id ? <Check className="w-3 h-3" /> : s.id}
                    </div>
                    <span
                      className={cn(
                        "text-[10px] font-medium transition-all",
                        step > s.id
                          ? "color-[#3d6b3d]"
                          : step === s.id
                            ? "color-[#2c4a2c]"
                            : "color-[#c0b8b0]",
                      )}
                    >
                      {s.label}
                    </span>
                  </div>
                  {idx < steps.length - 1 && (
                    <div
                      className={cn(
                        "flex-1 h-[1px] mx-2",
                        step > s.id ? "bg-[#a8c5a0]" : "bg-[#e8e2d8]",
                      )}
                    />
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-6 scrollbar-hide">
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-[11px] color-[#2c4a2c] font-medium border-b border-[#f0ece4] pb-1.5 mb-4 uppercase tracking-wider">
                      Información personal
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                          Nombre completo *
                        </label>
                        <input
                          value={data.name}
                          onChange={(e) =>
                            setData({ ...data, name: e.target.value })
                          }
                          placeholder="Ej. María García"
                          className={cn(
                            "w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] text-[#2c4a2c] outline-none transition-all placeholder:text-[#c0c0c0] focus:border-[#a8c5a0]",
                            errors.name && "border-[#e85a5a]",
                          )}
                        />
                        {errors.name && (
                          <p className="text-[10px] text-[#e85a5a] mt-1">
                            Campo requerido
                          </p>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                            Edad
                          </label>
                          <div className="space-y-2">
                            <input
                              type="number"
                              value={data.age}
                              onChange={(e) =>
                                setData({ ...data, age: e.target.value })
                              }
                              placeholder="25"
                              className={cn(
                                "w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] text-[#2c4a2c] outline-none transition-all focus:border-[#a8c5a0]",
                                data.isApproxAge &&
                                  "border-[#e8a87a] bg-[#fef8f3]",
                              )}
                            />
                            <label className="flex items-center gap-2 cursor-pointer group">
                              <input
                                type="checkbox"
                                checked={data.isApproxAge}
                                onChange={(e) =>
                                  setData({
                                    ...data,
                                    isApproxAge: e.target.checked,
                                  })
                                }
                                className="w-3.5 h-3.5 rounded border-[#e8e2d8] text-[#3d6b3d] focus:ring-[#3d6b3d]"
                              />
                              <span className="text-[10px] text-[#9aaa9a] group-hover:text-[#2c4a2c] transition-colors">
                                Dato aproximado
                              </span>
                            </label>
                            {data.isApproxAge && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-[#fef3e8] text-[#c87a3a] text-[9px] border border-[#e8c0a0] font-medium">
                                ⚠ Aproximado
                              </span>
                            )}
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                            Sexo
                          </label>
                          <select
                            value={data.sex}
                            onChange={(e) =>
                              setData({ ...data, sex: e.target.value })
                            }
                            className="w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] text-[#2c4a2c] outline-none transition-all focus:border-[#a8c5a0] appearance-none"
                          >
                            <option value="Femenino">Femenino</option>
                            <option value="Masculino">Masculino</option>
                            <option value="Prefiero no decir">
                              Prefiero no decir
                            </option>
                          </select>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 pt-4">
                        <div className="w-[60px] h-[60px] rounded-full bg-[#f7f3ec] border border-dashed border-[#dcd0c0] flex flex-col items-center justify-center text-[#9aaa9a] cursor-pointer hover:bg-[#f0f5f0] transition-colors">
                          <Camera className="w-5 h-5 mb-1" />
                          <span className="text-[9px]">Foto</span>
                        </div>
                        <p className="text-[10px] text-[#9aaa9a]">
                          Foto opcional para el expediente digital
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-[11px] color-[#2c4a2c] font-medium border-b border-[#f0ece4] pb-1.5 mb-4 uppercase tracking-wider">
                      Información clínica
                    </h3>
                    <div className="space-y-6">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                            Peso (kg) *
                          </label>
                          <input
                            type="number"
                            value={data.weight}
                            onChange={(e) =>
                              setData({ ...data, weight: e.target.value })
                            }
                            className={cn(
                              "w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] text-[#2c4a2c] outline-none transition-all focus:border-[#a8c5a0]",
                              data.isApproxWeight &&
                                "border-[#e8a87a] bg-[#fef8f3]",
                              errors.weight && "border-[#e85a5a]",
                            )}
                          />
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={data.isApproxWeight}
                              onChange={(e) =>
                                setData({
                                  ...data,
                                  isApproxWeight: e.target.checked,
                                })
                              }
                              className="w-3 h-3 text-[#3d6b3d] rounded"
                            />
                            <span className="text-[9px] text-[#9aaa9a]">
                              Aprox.
                            </span>
                          </label>
                          {data.isApproxWeight && (
                            <span className="inline-flex px-1.5 py-0.5 rounded-[4px] bg-[#fef3e8] text-[#c87a3a] text-[8px] border border-[#e8c0a0]">
                              ⚠ Aprox
                            </span>
                          )}
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                            Altura (m) *
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={data.height}
                            onChange={(e) =>
                              setData({ ...data, height: e.target.value })
                            }
                            className={cn(
                              "w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] text-[#2c4a2c] outline-none transition-all focus:border-[#a8c5a0]",
                              data.isApproxHeight &&
                                "border-[#e8a87a] bg-[#fef8f3]",
                              errors.height && "border-[#e85a5a]",
                            )}
                          />
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={data.isApproxHeight}
                              onChange={(e) =>
                                setData({
                                  ...data,
                                  isApproxHeight: e.target.checked,
                                })
                              }
                              className="w-3 h-3 text-[#3d6b3d] rounded"
                            />
                            <span className="text-[9px] text-[#9aaa9a]">
                              Aprox.
                            </span>
                          </label>
                          {data.isApproxHeight && (
                            <span className="inline-flex px-1.5 py-0.5 rounded-[4px] bg-[#fef3e8] text-[#c87a3a] text-[8px] border border-[#e8c0a0]">
                              ⚠ Aprox
                            </span>
                          )}
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                            % Grasa
                          </label>
                          <input
                            type="number"
                            value={data.fatPercentage}
                            onChange={(e) =>
                              setData({
                                ...data,
                                fatPercentage: e.target.value,
                              })
                            }
                            className={cn(
                              "w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] text-[#2c4a2c] outline-none transition-all focus:border-[#a8c5a0]",
                              data.isApproxFat &&
                                "border-[#e8a87a] bg-[#fef8f3]",
                            )}
                          />
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={data.isApproxFat}
                              onChange={(e) =>
                                setData({
                                  ...data,
                                  isApproxFat: e.target.checked,
                                })
                              }
                              className="w-3 h-3 text-[#3d6b3d] rounded"
                            />
                            <span className="text-[9px] text-[#9aaa9a]">
                              Aprox.
                            </span>
                          </label>
                          {data.isApproxFat && (
                            <span className="inline-flex px-1.5 py-0.5 rounded-[4px] bg-[#fef3e8] text-[#c87a3a] text-[8px] border border-[#e8c0a0]">
                              ⚠ Aprox
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                            Objetivo
                          </label>
                          <select
                            value={data.objective}
                            onChange={(e) =>
                              setData({ ...data, objective: e.target.value })
                            }
                            className="w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] text-[#2c4a2c] outline-none appearance-none"
                          >
                            <option value="">Seleccionar...</option>
                            <option value="Pérdida de grasa">
                              Pérdida de grasa
                            </option>
                            <option value="Ganancia muscular">
                              Ganancia muscular
                            </option>
                            <option value="Control de diabetes">
                              Control de diabetes
                            </option>
                            <option value="Hipertensión">Hipertensión</option>
                            <option value="Mantenimiento">Mantenimiento</option>
                            <option value="Personalizado">Personalizado</option>
                          </select>
                          {data.objective === "Personalizado" && (
                            <input
                              placeholder="Describe el objetivo..."
                              className="w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] mt-2 outline-none"
                              value={data.customObjective || ""}
                              onChange={(e) =>
                                setData({
                                  ...data,
                                  customObjective: e.target.value,
                                })
                              }
                            />
                          )}
                        </div>
                        <div className="bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] p-3 flex flex-col justify-center">
                          <span className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                            IMC Estimado
                          </span>
                          {imcValue ? (
                            <div className="flex items-center gap-2">
                              <span className="text-[18px] font-medium text-[#2c4a2c]">
                                {imcValue}
                              </span>
                              <span
                                className={cn(
                                  "text-[10px] font-medium",
                                  imcStatus?.color,
                                )}
                              >
                                {imcStatus?.label}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#c0b8b0] italic">
                              Pendiente de altura/peso
                            </span>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-medium text-[#9aaa9a] mb-2 block">
                          Restricciones / Diagnóstico
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {restrictionsOptions.map((r) => (
                            <button
                              key={r}
                              onClick={() => toggleRestriction(r)}
                              className={cn(
                                "px-3 py-1.5 rounded-full text-[10px] transition-all border-[0.5px]",
                                data.restrictions.includes(r)
                                  ? "bg-[#f0f5f0] border-[#a8c5a0] text-[#2c4a2c] font-medium shadow-sm"
                                  : "bg-[#f7f3ec] border-[#e8e2d8] text-[#9aaa9a] hover:border-[#a8c5a0] hover:text-[#2c4a2c]",
                              )}
                            >
                              {r}
                            </button>
                          ))}
                          <button
                            onClick={() =>
                              setData({
                                ...data,
                                showCustomRestriction:
                                  !data.showCustomRestriction,
                              })
                            }
                            className={cn(
                              "px-3 py-1.5 rounded-full text-[10px] transition-all border-[0.5px]",
                              data.showCustomRestriction
                                ? "bg-[#f0f5f0] border-[#a8c5a0] text-[#2c4a2c]"
                                : "bg-[#f7f3ec] border-[#e8e2d8] text-[#9aaa9a]",
                            )}
                          >
                            + Otro
                          </button>
                        </div>
                        {data.showCustomRestriction && (
                          <input
                            placeholder="Especificar otra condición..."
                            className="w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] mt-2 outline-none"
                            value={data.customRestriction}
                            onChange={(e) =>
                              setData({
                                ...data,
                                customRestriction: e.target.value,
                              })
                            }
                          />
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                            Alergias
                          </label>
                          <input
                            placeholder="Ej: Nueces, mariscos..."
                            className="w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] outline-none"
                            value={data.allergies}
                            onChange={(e) =>
                              setData({ ...data, allergies: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                            Alimentos que evita
                          </label>
                          <input
                            placeholder="Ej: Cebolla, brócoli..."
                            className="w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] outline-none"
                            value={data.avoidedFoods}
                            onChange={(e) =>
                              setData({ ...data, avoidedFoods: e.target.value })
                            }
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                          Notas iniciales
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Observaciones para la primera consulta..."
                          className="w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] outline-none resize-none"
                          value={data.notes}
                          onChange={(e) =>
                            setData({ ...data, notes: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-[11px] color-[#2c4a2c] font-medium border-b border-[#f0ece4] pb-1.5 mb-4 uppercase tracking-wider">
                      Información de contacto
                    </h3>
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                          Correo electrónico
                        </label>
                        <input
                          type="email"
                          placeholder="paciente@email.com"
                          className={cn(
                            "w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] outline-none",
                            errors.contact && "border-[#e85a5a]",
                          )}
                          value={data.email}
                          onChange={(e) =>
                            setData({ ...data, email: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block">
                          Teléfono / WhatsApp
                        </label>
                        <input
                          type="tel"
                          placeholder="+52 55 ..."
                          className={cn(
                            "w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] outline-none",
                            errors.contact && "border-[#e85a5a]",
                          )}
                          value={data.phone}
                          onChange={(e) =>
                            setData({ ...data, phone: e.target.value })
                          }
                        />
                        {errors.contact && (
                          <p className="text-[10px] text-[#e85a5a] mt-1">
                            Se requiere email o teléfono
                          </p>
                        )}
                      </div>
                      <div className="pt-4 mt-4 border-t border-[#f0ece4]">
                        <label className="text-[10px] font-medium text-[#9aaa9a] mb-1 block flex items-center gap-2">
                          <Calendar className="w-3 h-3" /> Agendar primera cita
                          (opcional)
                        </label>
                        <input
                          type="date"
                          className="w-full bg-[#f7f3ec] border border-[#e8e2d8] rounded-[7px] px-3 py-2 text-[13px] outline-none"
                          value={data.nextAppointmentDate}
                          onChange={(e) =>
                            setData({
                              ...data,
                              nextAppointmentDate: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Summary Card */}
                  <div className="bg-[#f7f3ec] rounded-[10px] p-4 border border-[#e8e2d8] shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-serif text-[14px] text-[#2c4a2c]">
                        {data.name || "Sin nombre"}
                      </h4>
                      <span className="text-[10px] font-medium text-[#3d6b3d] shrink-0">
                        {data.objective || "Objetivo por definir"}
                      </span>
                    </div>
                    {data.isApproxAge ||
                    data.isApproxWeight ||
                    data.isApproxHeight ||
                    data.isApproxFat ? (
                      <div className="space-y-1">
                        <p className="text-[9px] text-[#c87a3a] font-medium">
                          ⚠ Los siguientes datos son aproximados y requieren
                          verificación:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {data.isApproxAge && (
                            <span className="text-[8px] bg-[#fef3e8] border border-[#e8c0a0] px-1.5 py-0.5 rounded leading-none text-[#c87a3a]">
                              Edad
                            </span>
                          )}
                          {data.isApproxWeight && (
                            <span className="text-[8px] bg-[#fef3e8] border border-[#e8c0a0] px-1.5 py-0.5 rounded leading-none text-[#c87a3a]">
                              Peso
                            </span>
                          )}
                          {data.isApproxHeight && (
                            <span className="text-[8px] bg-[#fef3e8] border border-[#e8c0a0] px-1.5 py-0.5 rounded leading-none text-[#c87a3a]">
                              Altura
                            </span>
                          )}
                          {data.isApproxFat && (
                            <span className="text-[8px] bg-[#fef3e8] border border-[#e8c0a0] px-1.5 py-0.5 rounded leading-none text-[#c87a3a]">
                              % Grasa
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="text-[9px] text-[#3d6b3d] flex items-center gap-1">
                        <Check className="w-3 h-3" /> Todos los datos están
                        verificados
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-[#f0ece4] bg-white sticky bottom-0">
              <div className="flex gap-2 mb-2">
                {step > 1 && (
                  <button
                    onClick={handleBack}
                    className="bg-transparent border border-[#e8e2d8] text-[#9aaa9a] hover:bg-[#f7f3ec] hover:text-[#2c4a2c] transition-all px-4 py-2.5 rounded-[7.5px] text-[12px] font-medium flex items-center gap-1"
                  >
                    ← Atrás
                  </button>
                )}
                <button
                  onClick={step === 3 ? onSave : handleNext}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[7.5px] text-[12px] font-medium transition-all shadow-sm",
                    step === 3
                      ? "bg-[#2c4a2c] text-[#f5f0e8] hover:opacity-90"
                      : "bg-[#3d6b3d] text-[#f5f0e8] hover:opacity-95",
                  )}
                >
                  {step === 3 ? "Registrar paciente" : "Continuar →"}
                </button>
              </div>
              <p className="text-center text-[10px] text-[#9aaa9a]">
                Paso {step} de 3
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// --- Components ---

const Logo = ({
  className,
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) => (
  <div
    className={cn("flex items-center gap-2 cursor-pointer", className)}
    onClick={onClick}
  >
    <img src="/logonuvel.png" alt="Nuvel" className="w-8 h-8 object-contain" />
    <span
      style={{
        fontFamily: "Georgia,serif",
        fontSize: "22px",
        fontWeight: 400,
        letterSpacing: "-0.5px",
        color: "#2c4a2c",
      }}
    >
      Nuvel
    </span>
  </div>
);

interface LandingViewProps {
  setView: (view: View) => void;
  isLoggedIn: boolean;
}

const LandingView = ({ setView, isLoggedIn }: LandingViewProps) => {
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      title: "Dashboard Inteligente",
      desc: "Vista 360° de tu consulta diaria.",
      icon: Layout,
    },
    {
      title: "Gestión de Pacientes",
      desc: "Perfiles clínicos con historial completo.",
      icon: Users,
    },
    {
      title: "Agenda Integrada",
      desc: "Sincroniza todas tus citas fácilmente.",
      icon: Calendar,
    },
    {
      title: "Editor de Planes",
      desc: "Ahorra horas estructurando planes.",
      icon: Sparkles,
    },
  ];

  return (
    <div className="bg-[#f7f3ec] min-h-screen text-[#1a1a1a] selection:bg-[#3d6b3d]/20">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-[#f7f3ec]">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Logo onClick={() => setView("landing")} className="cursor-pointer" />
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5a7a5a]">
            <a
              href="#features"
              className="hover:text-[#3d6b3d] transition-colors"
            >
              Funcionalidades
            </a>
            <a
              href="#pricing"
              className="hover:text-[#3d6b3d] transition-colors"
            >
              Precios
            </a>
            <button
              onClick={() => (isLoggedIn ? setView("app") : setView("login"))}
              className="text-[#5a7a5a] hover:text-[#3d6b3d] transition-colors"
            >
              Iniciar sesión
            </button>
            <button
              onClick={() => setView("app")}
              className="bg-[#3d6b3d] text-[#f5f0e8] px-5 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-all"
            >
              Probar gratis
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-40 pb-32 px-6 bg-[#f7f3ec] text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 bg-[#eee8dc] text-[#5a7a5a] px-3 py-1 rounded-full text-[11px] border border-[#d8d0c0]">
          <div className="w-1.5 h-1.5 rounded-full bg-[#3d6b3d]"></div> Nuvel OS
          · Acceso anticipado
        </div>

        <h1 className="text-5xl font-serif text-[#2c4a2c] mt-6 leading-[1.15] tracking-[-0.5px] max-w-[600px]">
          La consulta del nutriólogo, finalmente{" "}
          <span className="italic text-[#3d6b3d]">organizada.</span>
        </h1>

        <p className="text-lg text-[#6a7a6a] mt-8 max-w-[480px] leading-relaxed">
          Gestiona pacientes, agenda citas y genera planes con IA. Todo desde un
          solo lugar, sin Excel ni PDFs perdidos.
        </p>

        <div className="flex items-center gap-2.5 mt-8">
          <button
            onClick={() => setView("app")}
            className="bg-[#3d6b3d] text-[#f5f0e8] px-6 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-all"
          >
            Probar gratis
          </button>
          <button
            onClick={() => setView("login")}
            className="border border-[#a8c5a0] text-[#3d6b3d] px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#a8c5a0]/10 transition-all"
          >
            Ver cómo funciona
          </button>
        </div>

        <p className="text-[11px] text-[#9aaa9a] mt-3">
          Sin tarjeta de crédito · 5 accesos gratuitos disponibles
        </p>
      </section>

      {/* Benefits Grid */}

      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              t: "Centraliza todo",
              d: "Todos tus pacientes en un solo lugar, perfectamente organizados.",
              i: Users,
            },
            {
              t: "Agenda citas fácilmente",
              d: "Programa citas y recibe recordatorios en segundos.",
              i: Calendar,
            },
            {
              t: "Lleva seguimiento profesional",
              d: "Evolución histórica visible en perfiles inteligentes.",
              i: History,
            },
            {
              t: "Mejora la experiencia",
              d: "Entrega planes profesionales que tus pacientes amarán.",
              i: ClipboardCheck,
            },
          ].map((b, i) => (
            <div
              key={i}
              className="p-8 bg-white rounded-[16px] border border-[#e8e2d8] space-y-5 hover:shadow-[0_4px_20px_rgba(44,74,44,0.06)] transition-all group"
            >
              <div className="w-12 h-12 bg-[#f0f5f0] rounded-[10px] flex items-center justify-center border border-[#e8e2d8] group-hover:scale-105 transition-transform">
                <b.i className="w-5 h-5 text-[#2c4a2c]" />
              </div>
              <h3 className="text-[18px] font-medium tracking-tight text-[#2c4a2c]">
                {b.t}
              </h3>
              <p className="text-[14px] text-[#6a7a6a] font-medium leading-relaxed">
                {b.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Demo Section */}
      <section className="py-32 bg-[#2c4a2c] text-[#f5f0e8] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-24">
            <h2 className="text-5xl md:text-6xl font-semibold tracking-tight mb-8">
              Una suite diseñada para el mundo real
            </h2>
            <p className="text-xl opacity-60 font-medium leading-relaxed">
              Todo lo que necesitas para que tu consulta rinda como un reloj
              suizo. Sin herramientas externas, sin complicaciones.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-4">
              {features.map((f, i) => (
                <button
                  key={i}
                  onClick={() => setActiveFeature(i)}
                  className={cn(
                    "w-full text-left p-8 rounded-[16px] transition-all border flex items-center gap-6 group",
                    activeFeature === i
                      ? "bg-[#3d6b3d] border-[#a8c5a0] shadow-xl"
                      : "bg-transparent border-transparent hover:bg-[#3d6b3d]/50",
                  )}
                >
                  <div
                    className={cn(
                      "w-14 h-14 rounded-[12px] flex items-center justify-center transition-all",
                      activeFeature === i
                        ? "bg-[#f5f0e8] text-[#2c4a2c]"
                        : "bg-[#f5f0e8]/10 group-hover:scale-105",
                    )}
                  >
                    <f.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-[18px] font-medium mb-1">{f.title}</h3>
                    <p className="opacity-80 font-medium text-[13px]">
                      {f.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            <div className="bg-[#3d6b3d]/10 p-4 rounded-[16px] border border-[#a8c5a0]/20">
              <div className="bg-[#f7f3ec] rounded-[16px] p-12 text-[#1a1a1a] space-y-8 min-h-[400px] flex flex-col justify-center border border-[#e8e2d8]">
                <div className="w-20 h-20 bg-[#f0f5f0] rounded-[12px] flex items-center justify-center text-[#2c4a2c] mx-auto border border-[#e8e2d8]">
                  {React.createElement(features[activeFeature].icon, {
                    size: 32,
                  })}
                </div>
                <div className="text-center space-y-4">
                  <h4 className="text-3xl font-semibold tracking-tight">
                    {features[activeFeature].title}
                  </h4>
                  <p className="text-[#6a7a6a] max-w-sm mx-auto font-medium">
                    Renderizando funcionalidad simulada en vivo para tu
                    consulta.
                  </p>
                </div>
                <div className="flex gap-2 justify-center">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={cn(
                        "w-2 h-2 rounded-full",
                        i === activeFeature + 1
                          ? "bg-primary"
                          : "bg-outline/20",
                      )}
                    ></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-24">
            <h2 className="text-5xl font-semibold tracking-tight mb-6">
              Planes que crecen contigo
            </h2>
            <p className="text-xl text-[#1a1a1a]-variant font-medium">
              Simple. Transparente. Profesional.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-white p-12 rounded-[16px] border border-[#e8e2d8] space-y-10 relative">
              <div className="space-y-4">
                <h3 className="text-[20px] font-medium tracking-tight text-[#6a7a6a]">
                  Plan Starter
                </h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-[48px] font-medium tracking-tighter text-[#2c4a2c]">
                    $0
                  </span>
                  <span className="text-[16px] font-medium text-[#6a7a6a]">
                    primer mes
                  </span>
                </div>
                <p className="text-[#6a7a6a] font-medium text-[16px] leading-relaxed">
                  Para nutriólogos que están iniciando su propia consulta
                  clínica.
                </p>
              </div>
              <ul className="space-y-4">
                {[
                  "Pacientes ilimitados",
                  "Agenda integrada",
                  "Seguimiento básico",
                  "Soporte comunitario",
                ].map((f, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 font-medium text-[#2c4a2c]"
                  >
                    <Check className="text-nuvel-green w-5 h-5 flex-shrink-0" />{" "}
                    {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => setView("app")}
                className="w-full bg-[#f0f5f0] text-[#2c4a2c] py-4 rounded-[10px] font-medium text-[15px] hover:bg-[#e8f0e8] transition-all border border-[#e8e2d8]"
              >
                Elegir Starter
              </button>
            </div>
            <div className="bg-[#2c4a2c] p-12 rounded-[12px] text-[#f5f0e8] space-y-10 relative shadow-[0_2px_12px_rgba(44,74,44,0.08)] transform md:-translate-y-4 scale-105 z-10">
              <div className="absolute top-8 right-8 bg-[#3d6b3d] text-[#f5f0e8] px-3 py-1.5 rounded-[8px] text-[11px] font-medium">
                Recomendado
              </div>
              <div className="space-y-4">
                <h3 className="text-[20px] font-medium tracking-tight text-[#a8c5a0]">
                  Plan Pro
                </h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-[48px] font-medium tracking-tighter text-[#f5f0e8]">
                    $149
                  </span>
                  <span className="text-[16px] font-medium text-[#a8c5a0]">
                    MXN / mes
                  </span>
                </div>
                <p className="font-medium text-[16px] text-[#a8c5a0] leading-relaxed">
                  La experiencia completa para escalar tu red de pacientes
                  profesional.
                </p>
              </div>
              <ul className="space-y-4">
                {[
                  "Todo en Starter",
                  "Editor de Planes Avanzado",
                  "Perfil clínico completo",
                  "Reportes en PDF",
                  "Soporte prioritario",
                ].map((f, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 font-medium text-[#f5f0e8]"
                  >
                    <Check className="text-[#a8c5a0] w-[20px] h-[20px] flex-shrink-0" />{" "}
                    {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => setView("app")}
                className="w-full bg-[#f5f0e8] text-[#2c4a2c] py-4 rounded-[10px] font-medium text-[16px] hover:opacity-90 transition-all"
              >
                Comenzar Pro
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 text-center bg-[#f7f3ec]">
        <div className="max-w-3xl mx-auto space-y-8">
          <h2 className="text-4xl font-normal text-[#2c4a2c] tracking-tight leading-tight">
            Tu consulta merece mejores herramientas.
          </h2>
          <p className="text-[16px] text-[#6a7a6a] font-medium">
            Nuvel centraliza todo lo que necesitas en un solo lugar.
          </p>
          <button
            onClick={() => setView("app")}
            className="bg-[#3d6b3d] text-[#f5f0e8] font-medium py-4 px-12 rounded-[10px] text-[16px] hover:opacity-90 transition-all mt-4"
          >
            Probar Nuvel gratis
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 border-t border-[#e8e2d8] bg-white">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-16">
          <div className="col-span-1 md:col-span-2 space-y-6">
            <Logo />
            <p className="text-[#6a7a6a] font-medium max-w-sm mt-4">
              La plataforma definitiva para gestionar tu consulta clínica.
              Diseñada por y para especialistas en nutrición.
            </p>
          </div>
          <div className="space-y-6 text-[14px]">
            <h4 className="font-medium text-[12px] text-nuvel-muted">
              Navegación
            </h4>
            <ul className="space-y-4 font-medium text-[#2c4a2c]">
              <li>
                <button
                  onClick={() => setView("app")}
                  className="hover:text-nuvel-green transition-colors"
                >
                  Software
                </button>
              </li>
              <li>
                <a
                  href="#features"
                  className="hover:text-nuvel-green transition-colors"
                >
                  Funcionalidades
                </a>
              </li>
              <li>
                <a
                  href="#pricing"
                  className="hover:text-nuvel-green transition-colors"
                >
                  Precios
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-6 text-[14px]">
            <h4 className="font-medium text-[12px] text-nuvel-muted">
              Compañía
            </h4>
            <ul className="space-y-4 font-medium text-[#2c4a2c]">
              <li>
                <a
                  href="#"
                  className="hover:text-nuvel-green transition-colors"
                >
                  Nosotros
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-nuvel-green transition-colors"
                >
                  Contacto
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};

interface LoginViewProps {
  setView: (view: View) => void;
  setIsLoggedIn: (val: boolean) => void;
}

const LoginView = ({ setView, setIsLoggedIn }: LoginViewProps) => (
  <div className="min-h-screen bg-[#f7f3ec] flex items-center justify-center p-6">
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-md bg-nuvel-surface p-10 rounded-[16px] shadow-[0_4px_24px_rgba(44,74,44,0.08)] border border-nuvel-border"
    >
      <div className="text-center mb-10">
        <img
          src="/logonuvel.png"
          alt="Nuvel"
          className="w-12 h-12 object-contain mx-auto mb-8"
        />
        <h2 className="text-[20px] font-medium text-nuvel-green-dark">
          Bienvenido de nuevo
        </h2>
        <p className="text-[#6a7a6a] font-medium mt-2 text-[14px]">
          Ingresa a tu cuenta profesional
        </p>
      </div>

      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          setIsLoggedIn(true);
          setView("app");
        }}
      >
        <div className="space-y-2">
          <label className="text-[11px] font-medium text-nuvel-muted px-1">
            Email
          </label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-nuvel-muted" />
            <input
              type="email"
              required
              className="w-full pl-12 pr-4 py-3 bg-[#f7f3ec] rounded-[10px] border border-nuvel-border focus:border-nuvel-green focus:outline-none transition-all font-medium text-[13px]"
              placeholder="tu@email.com"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-[11px] font-medium text-nuvel-muted px-1">
            Contraseña
          </label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-nuvel-muted" />
            <input
              type="password"
              required
              className="w-full pl-12 pr-4 py-3 bg-[#f7f3ec] rounded-[10px] border border-nuvel-border focus:border-nuvel-green focus:outline-none transition-all font-medium text-[13px]"
              placeholder="••••••••"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full bg-[#3d6b3d] text-[#f5f0e8] font-medium py-3 rounded-[10px] shadow-[0_2px_8px_rgba(44,74,44,0.12)] hover:opacity-90 transition-all font-[14px]"
        >
          Iniciar sesión
        </button>
      </form>

      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#e8e2d8]"></div>
        </div>
        <div className="relative flex justify-center text-[11px]">
          <span className="bg-nuvel-surface px-2 text-nuvel-muted font-medium">
            O
          </span>
        </div>
      </div>

      <button
        onClick={() => {
          setIsLoggedIn(false);
          setView("app");
        }}
        className="w-full bg-[#f0f5f0] text-[#2c4a2c] font-medium py-3 rounded-[10px] hover:bg-[#e8f0e8] transition-all flex items-center justify-center gap-2"
      >
        Continuar como invitado <ArrowRight className="w-4 h-4" />
      </button>

      <button
        onClick={() => setView("landing")}
        className="w-full mt-8 text-nuvel-muted font-medium text-[13px] hover:text-[#2c4a2c] transition-colors flex items-center justify-center gap-2"
      >
        <ArrowRight className="w-4 h-4 rotate-180" /> Volver al inicio
      </button>
    </motion.div>
  </div>
);

interface AppViewProps {
  setView: (view: View) => void;
  appTab: AppTab;
  setAppTab: (tab: AppTab) => void;
  setIsLoggedIn: (val: boolean) => void;
  objective: string;
  setObjective: (val: string) => void;
  restrictions: string;
  setRestrictions: (val: string) => void;
  rawPlan: string;
  setRawPlan: (val: string) => void;
  handleGenerate: () => void;
  isGenerating: boolean;
  structuredPlan: StructuredPlan | null;
  setStructuredPlan: (plan: StructuredPlan | null) => void;
  copyToClipboard: () => void;
  getIcon: (name: string) => React.ReactNode;
  error: string | null;
  isLoggedIn: boolean;
  hasUsedGuestDemo: boolean;
  selectedPatient: Patient | null;
  setSelectedPatient: (p: Patient | null) => void;
  patients: Patient[];
  appointments: Appointment[];
  tasks: Task[];
  addPatient: (p: Patient) => void;
  updatePatient: (p: Patient) => void;
  addAppointment: (a: Appointment) => void;
  brandSettings: BrandSettings;
  setBrandSettings: (s: BrandSettings) => void;
  activities: ActivityItem[];
  plansHistory: PlanHistoryItem[];
  addPlan: (plan: PlanHistoryItem) => void;
  updatePlan: (id: string, updates: Partial<PlanHistoryItem>) => void;
  addToast: (message: string, type?: "success" | "error" | "info") => void;
  prospects: Prospect[];
  addProspect: (p: Prospect) => void;
  updateProspect: (id: string, updates: Partial<Prospect>) => void;
  confirmProspect: (prospect: Prospect) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;
  showPlanSuggestions: string[];
  setShowPlanSuggestions: (s: string[]) => void;
  planMode: "manual" | "ai" | "hybrid";
  setPlanMode: (mode: "manual" | "ai" | "hybrid") => void;
  handleHybridAction: (action: "improve" | "complete") => void;
  showPatientDrawer: boolean;
  setShowPatientDrawer: (val: boolean) => void;
  drawerStep: 1 | 2 | 3;
  setDrawerStep: (step: 1 | 2 | 3) => void;
  newPatientData: any;
  setNewPatientData: (data: any) => void;
  fieldErrors: Record<string, boolean>;
  setFieldErrors: (errors: Record<string, boolean>) => void;
}

const PublicLandingView = ({
  brandSettings,
  setView,
  addProspect,
  addToast,
}: {
  brandSettings: BrandSettings;
  setView: (v: View) => void;
  addProspect: (p: Prospect) => void;
  addToast: (m: string, t?: "success" | "error" | "info") => void;
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    objective: "",
    weight: "",
    height: "",
    age: "",
    fatPercentage: "",
    appointmentType: "Presencial",
    message: "",
    suggestedDate: "",
    suggestedTime: "",
  });

  const slots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "01:00 PM",
    "04:00 PM",
    "06:00 PM",
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.suggestedDate ||
      !formData.suggestedTime
    ) {
      addToast("Por favor completa los campos requeridos", "error");
      return;
    }

    const newProspect: Prospect = {
      id: Date.now().toString(),
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      objective: formData.objective,
      weight: formData.weight,
      height: formData.height,
      age: formData.age,
      fatPercentage: formData.fatPercentage,
      appointmentType: formData.appointmentType as "Presencial" | "En línea",
      message: formData.message,
      requestDate: new Date().toISOString().split("T")[0],
      suggestedDate: formData.suggestedDate,
      suggestedTime: formData.suggestedTime,
      status: "Nuevo",
    };

    addProspect(newProspect);
    addToast("Solicitud enviada. Tu nutriólogo la revisará pronto.", "success");
  };

  return (
    <div className="bg-[#f7f3ec] min-h-screen text-[#1a1a1a] selection:bg-[#3d6b3d]/20">
      <div className="max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-16 animate-in fade-in slide-in-from-top-10">
          <img
            src="/logonuvel.png"
            alt="Nuvel"
            className="w-24 h-24 object-contain mx-auto mb-6"
          />
          <h1 className="text-[32px] font-serif text-[#2c4a2c] mb-4">
            {brandSettings.clinicianName || "Nuvel"}
          </h1>
          <p className="text-[#6a7a6a] font-medium text-[16px]">
            Nutrición basada en evidencia para tus objetivos reales.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <span className="px-4 py-1.5 bg-[#ffffff] rounded-[8px] text-[12px] font-medium text-[#2c4a2c] border border-[#e8e2d8]">
              Medicina
            </span>
            <span className="px-4 py-1.5 bg-[#ffffff] rounded-[8px] text-[12px] font-medium text-[#2c4a2c] border border-[#e8e2d8]">
              Salud Integral
            </span>
          </div>
        </div>

        <div className="bg-white rounded-[16px] shadow-[0_4px_32px_rgba(44,74,44,0.06)] border border-[#e8e2d8] overflow-hidden">
          <div className="p-12 lg:p-16">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-[24px] font-medium mb-2 text-[#2c4a2c]">
                Solicitar Evaluación
              </h2>
              <p className="text-[#6a7a6a] text-[14px] font-medium mb-12">
                La solicitud será revisada por tu nutriólogo antes de confirmar
                tu cita.
              </p>

              <form onSubmit={handleSubmit} className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[11px] font-medium text-nuvel-muted">
                      Nombre Completo *
                    </label>
                    <input
                      required
                      type="text"
                      className="w-full p-4 rounded-[10px] bg-nuvel-bg border border-[#e8e2d8] focus:border-[#3d6b3d] focus:outline-none font-medium transition-all text-[13px]"
                      placeholder="Ej. Ana García"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-medium text-nuvel-muted">
                      Email *
                    </label>
                    <input
                      required
                      type="email"
                      className="w-full p-4 rounded-[10px] bg-nuvel-bg border border-[#e8e2d8] focus:border-[#3d6b3d] focus:outline-none font-medium transition-all text-[13px]"
                      placeholder="ana@email.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[11px] font-medium text-nuvel-muted">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      required
                      type="tel"
                      className="w-full p-4 rounded-[10px] bg-nuvel-bg border border-[#e8e2d8] focus:border-[#3d6b3d] focus:outline-none font-medium transition-all text-[13px]"
                      placeholder="+52 55 ..."
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-medium text-nuvel-muted">
                      Objetivo de Salud
                    </label>
                    <input
                      type="text"
                      className="w-full p-4 rounded-[10px] bg-nuvel-bg border border-[#e8e2d8] focus:border-[#3d6b3d] focus:outline-none font-medium transition-all text-[13px]"
                      placeholder="Ej. Bajar de peso, aumento de masa"
                      value={formData.objective}
                      onChange={(e) =>
                        setFormData({ ...formData, objective: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[11px] font-medium text-nuvel-muted">
                      Tipo de Cita
                    </label>
                    <div className="flex gap-4 p-2 bg-[#f7f3ec] rounded-[10px] border border-[#e8e2d8]">
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            appointmentType: "Presencial",
                          })
                        }
                        className={cn(
                          "flex-grow py-3 rounded-[6px] text-[12px] font-medium transition-all",
                          formData.appointmentType === "Presencial"
                            ? "bg-white text-[#2c4a2c] shadow-[0_1px_4px_rgba(44,74,44,0.06)] border border-[#e8e2d8]"
                            : "text-[#6a7a6a]",
                        )}
                      >
                        Presencial
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            appointmentType: "En línea",
                          })
                        }
                        className={cn(
                          "flex-grow py-3 rounded-[6px] text-[12px] font-medium transition-all",
                          formData.appointmentType === "En línea"
                            ? "bg-white text-[#2c4a2c] shadow-[0_1px_4px_rgba(44,74,44,0.06)] border border-[#e8e2d8]"
                            : "text-[#6a7a6a]",
                        )}
                      >
                        En línea
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-medium text-nuvel-muted">
                      Día Sugerido *
                    </label>
                    <input
                      required
                      type="date"
                      className="w-full p-4 rounded-[10px] bg-nuvel-bg border border-[#e8e2d8] focus:border-[#3d6b3d] focus:outline-none font-medium transition-all text-[13px]"
                      value={formData.suggestedDate}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          suggestedDate: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[11px] font-medium text-nuvel-muted block">
                    Horario Sugerido *
                  </label>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {slots.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          setFormData({ ...formData, suggestedTime: s })
                        }
                        className={cn(
                          "py-3 rounded-[8px] text-[12px] font-medium border transition-all",
                          formData.suggestedTime === s
                            ? "bg-nuvel-green border-nuvel-green text-[#f5f0e8] shadow-[0_2px_8px_rgba(44,74,44,0.12)]"
                            : "bg-white border-[#e8e2d8] text-[#6a7a6a] hover:border-nuvel-green",
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-nuvel-muted">
                    Mensaje Breve (Opcional)
                  </label>
                  <textarea
                    className="w-full p-4 rounded-[10px] bg-nuvel-bg border border-[#e8e2d8] focus:border-[#3d6b3d] focus:outline-none font-medium transition-all min-h-[120px] text-[13px]"
                    placeholder="Cuéntanos un poco más sobre ti..."
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#3d6b3d] text-[#f5f0e8] font-medium py-4 rounded-[10px] hover:opacity-90 transition-all text-[15px] group shadow-[0_2px_12px_rgba(44,74,44,0.08)]"
                >
                  Enviar Solicitud{" "}
                  <ArrowRight className="inline-block ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </form>
            </div>
          </div>
          <div className="bg-[#f0f5f0] p-6 text-center border-t border-[#e8e2d8]">
            <p className="text-[11px] font-medium text-[#6a7a6a]">
              Desarrollado con Nuvel Profesional
            </p>
          </div>
        </div>

        <div className="mt-12 text-center">
          <button
            onClick={() => setView("landing")}
            className="text-xs font-bold text-on-surface-variant hover:text-primary transition-colors flex items-center gap-2 mx-auto"
          >
            <ChevronLeft className="w-4 h-4" /> Volver al sitio principal
          </button>
        </div>
      </div>
    </div>
  );
};

const MetricForm = ({
  onAdd,
  onCancel,
}: {
  onAdd: (m: PatientMetric) => void;
  onCancel: () => void;
}) => {
  const [metric, setMetric] = useState<PatientMetric>({
    date: new Date().toISOString().split("T")[0],
    weight: 0,
    fatPercentage: 0,
    waist: 0,
  });

  return (
    <div className="bg-[#f0f5f0] p-6 rounded-[12px] border border-nuvel-green-light space-y-4">
      <h4 className="text-[14px] font-medium text-nuvel-green-dark">
        Nueva Medición
      </h4>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-nuvel-muted">
            Fecha
          </label>
          <input
            type="date"
            value={metric.date}
            onChange={(e) => setMetric({ ...metric, date: e.target.value })}
            className="w-full p-3 bg-white rounded-[8px] border border-nuvel-border font-medium text-[13px] text-nuvel-text focus:border-nuvel-green focus:outline-none"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-nuvel-muted">
            Peso (kg)
          </label>
          <input
            type="number"
            placeholder="0.0"
            onChange={(e) =>
              setMetric({ ...metric, weight: parseFloat(e.target.value) })
            }
            className="w-full p-3 bg-white rounded-[8px] border border-nuvel-border font-medium text-[13px] text-nuvel-text focus:border-nuvel-green focus:outline-none"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-nuvel-muted">
            Grasa %
          </label>
          <input
            type="number"
            placeholder="0.0"
            onChange={(e) =>
              setMetric({
                ...metric,
                fatPercentage: parseFloat(e.target.value),
              })
            }
            className="w-full p-3 bg-white rounded-[8px] border border-nuvel-border font-medium text-[13px] text-nuvel-text focus:border-nuvel-green focus:outline-none"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-nuvel-muted">
            Cintura (cm)
          </label>
          <input
            type="number"
            placeholder="0.0"
            onChange={(e) =>
              setMetric({ ...metric, waist: parseFloat(e.target.value) })
            }
            className="w-full p-3 bg-white rounded-[8px] border border-nuvel-border font-medium text-[13px] text-nuvel-text focus:border-nuvel-green focus:outline-none"
          />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button
          onClick={onCancel}
          className="text-[12px] font-medium text-nuvel-muted px-4 hover:text-[#2c4a2c]"
        >
          Cancelar
        </button>
        <button
          onClick={() => onAdd(metric)}
          className="bg-nuvel-green text-[#f5f0e8] px-5 py-2 rounded-[8px] text-[12px] font-medium hover:opacity-90 transition-all"
        >
          Guardar Medición
        </button>
      </div>
    </div>
  );
};

const ProspectsView = ({
  prospects,
  confirmProspect,
  updateProspect,
  setAppTab,
  addToast,
  onReschedule,
}: {
  prospects: Prospect[];
  confirmProspect: (p: Prospect) => void;
  updateProspect: (id: string, u: Partial<Prospect>) => void;
  setAppTab: (t: AppTab) => void;
  addToast: (m: string, t?: any) => void;
  onReschedule: (p: Prospect) => void;
}) => {
  const [filter, setFilter] = useState<
    "Todos" | "Nuevo" | "Pendiente" | "Confirmado" | "Descartado"
  >("Todos");

  const filtered = prospects.filter((p) =>
    filter === "Todos" ? true : p.status === filter,
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-[18px] font-serif text-nuvel-green-dark tracking-tight">
            Gestión de Solicitudes
          </h2>
          <p className="text-nuvel-muted text-[13px] font-medium">
            Buzón centralizado de prospectos y agendamientos externos.
          </p>
        </div>
        <div className="flex bg-[#f7f3ec] p-1 rounded-[8px]">
          {["Todos", "Nuevo", "Pendiente", "Confirmado", "Descartado"].map(
            (f) => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={cn(
                  "px-3 py-1.5 rounded-[6px] text-[11px] transition-all",
                  filter === f
                    ? "bg-[#ffffff] text-[#2c4a2c] font-medium border border-[#e8e2d8]"
                    : "text-[#9aaa9a] border border-transparent font-medium hover:text-[#2c4a2c]",
                )}
              >
                {f}
              </button>
            ),
          )}
        </div>
      </div>

      <div className="bg-nuvel-surface rounded-[12px] border border-nuvel-border shadow-[0_2px_12px_rgba(44,74,44,0.08)] overflow-hidden">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e8e2d8]">
                <th className="px-4 py-3 text-[11px] font-medium text-[#9aaa9a]">
                  Candidato
                </th>
                <th className="px-4 py-3 text-[11px] font-medium text-[#9aaa9a]">
                  Programación
                </th>
                <th className="px-4 py-3 text-[11px] font-medium text-[#9aaa9a]">
                  Modalidad
                </th>
                <th className="px-4 py-3 text-[11px] font-medium text-[#9aaa9a]">
                  Estado Operativo
                </th>
                <th className="px-4 py-3 text-[11px] font-medium text-[#9aaa9a] text-right">
                  Herramientas
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8e2d8]">
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  className="group hover:bg-[#f7f3ec] transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-[32px] h-[32px] rounded-[8px] bg-[#f0f5f0] flex items-center justify-center text-[#3d6b3d] font-medium text-[14px]">
                        {p.name[0]}
                      </div>
                      <div>
                        <p className="font-medium text-nuvel-text text-[13px] leading-tight">
                          {p.name}
                        </p>
                        <p className="text-[11px] text-nuvel-muted lowercase leading-tight">
                          {p.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-[12px] font-medium text-nuvel-text mb-0.5">
                        {p.suggestedDate}
                      </p>
                      <p className="text-[11px] font-medium text-[#9aaa9a] leading-none">
                        {p.suggestedTime}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "px-2 py-0.5 text-[9px] rounded-[10px]",
                        p.appointmentType === "En línea"
                          ? "bg-[#e8f0f8] text-[#1a4a6a]"
                          : "bg-[#f0f5f0] text-[#2c4a2c]",
                      )}
                    >
                      {p.appointmentType}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "px-2 py-0.5 text-[9px] rounded-[10px]",
                        p.status === "Nuevo"
                          ? "bg-[#fef3e8] text-[#8a5a1a]"
                          : p.status === "Pendiente"
                            ? "bg-[#fff8e8] text-[#8a6a1a]"
                            : p.status === "Confirmado"
                              ? "bg-[#e8f5e8] text-[#2c6a2c]"
                              : "bg-[#f5f0f0] text-[#8a4a4a]",
                      )}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                      {p.status !== "Confirmado" &&
                        p.status !== "Descartado" && (
                          <>
                            <button
                              onClick={() => onReschedule(p)}
                              className="p-1.5 hover:bg-orange-50 text-orange-600 rounded-[6px] border border-orange-200 transition-all"
                              title="Proponer nuevo horario"
                            >
                              <Clock className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => confirmProspect(p)}
                              className="p-1.5 hover:bg-green-50 text-nuvel-green rounded-[6px] border border-nuvel-green-light transition-all"
                              title="Confirmar Clínica"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                updateProspect(p.id, { status: "Descartado" })
                              }
                              className="p-1.5 hover:bg-red-50 text-red-600 rounded-[6px] border border-red-200 transition-all"
                              title="Descartar Solicitud"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      <button
                        onClick={() =>
                          addToast(
                            `Memoria: ${p.message || "Sin mensaje"}`,
                            "info",
                          )
                        }
                        className="p-1.5 hover:bg-nuvel-green-bg text-nuvel-green rounded-[6px] border border-nuvel-border transition-all"
                      >
                        <Info className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <p className="text-[13px] font-medium text-nuvel-muted">
                      Sin registros que coincidan con el filtro seleccionado.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
        <div className="bg-nuvel-surface p-[14px] rounded-[10px] border border-nuvel-border shadow-[0_1px_8px_rgba(44,74,44,0.06)] flex flex-col justify-between">
          <div className="flex justify-between items-center mb-5">
            <div className="p-1.5 rounded-[7px] bg-nuvel-green-bg text-nuvel-green">
              <Users className="w-[20px] h-[20px]" />
            </div>
          </div>
          <div>
            <p className="text-[11px] font-medium text-nuvel-muted mb-1">
              Total solicitudes
            </p>
            <p className="text-[22px] font-medium text-nuvel-green-dark leading-none">
              {prospects.length}
            </p>
          </div>
        </div>

        <div className="bg-nuvel-surface p-[14px] rounded-[10px] border border-nuvel-border shadow-[0_1px_8px_rgba(44,74,44,0.06)] flex flex-col justify-between">
          <div className="flex justify-between items-center mb-5">
            <div className="p-1.5 rounded-[7px] bg-[#fef3e8] text-[#8a5a1a]">
              <Clock className="w-[20px] h-[20px]" />
            </div>
          </div>
          <div>
            <p className="text-[11px] font-medium text-nuvel-muted mb-1">
              Pendientes de respuesta
            </p>
            <p className="text-[22px] font-medium text-nuvel-green-dark leading-none">
              {
                prospects.filter(
                  (p) => p.status === "Pendiente" || p.status === "Nuevo",
                ).length
              }
            </p>
          </div>
        </div>

        <div className="bg-nuvel-surface p-[14px] rounded-[10px] border border-nuvel-border shadow-[0_1px_8px_rgba(44,74,44,0.06)] flex flex-col justify-between">
          <div className="flex justify-between items-center mb-5">
            <div className="p-1.5 rounded-[7px] bg-[#e8f5e8] text-[#2c6a2c]">
              <CheckCircle2 className="w-[20px] h-[20px]" />
            </div>
          </div>
          <div>
            <p className="text-[11px] font-medium text-nuvel-muted mb-1">
              Confirmadas este mes
            </p>
            <p className="text-[22px] font-medium text-nuvel-green-dark leading-none">
              {prospects.filter((p) => p.status === "Confirmado").length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const ClinicalContextModal = ({
  patient,
  onSave,
  onCancel,
}: {
  patient: Patient;
  onSave: (p: Patient) => void;
  onCancel: () => void;
}) => {
  const [data, setData] = useState({
    objective: patient.objective,
    restrictions: patient.restrictions,
    allergies: patient.allergies || "",
    avoidedFoods: patient.avoidedFoods || "",
    preferences: patient.preferences || "",
    notes: patient.notes,
  });

  return (
    <div className="fixed inset-0 bg-[#1a1a1a]/40 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-nuvel-surface w-full max-w-2xl rounded-[16px] shadow-[0_8px_30px_rgba(44,74,44,0.12)] border border-nuvel-border overflow-hidden"
      >
        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-[20px] font-medium text-nuvel-green-dark">
              Contexto Clínico Nutricional
            </h3>
            <button
              onClick={onCancel}
              className="text-[#6a7a6a] hover:text-[#2c4a2c] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-nuvel-muted pl-1">
                  Objetivo del plan
                </label>
                <input
                  value={data.objective}
                  onChange={(e) =>
                    setData({ ...data, objective: e.target.value })
                  }
                  className="w-full p-3 bg-[#f7f3ec] rounded-[10px] border border-nuvel-border focus:border-nuvel-green focus:outline-none transition-all font-medium text-[13px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-nuvel-muted pl-1">
                  Alergias
                </label>
                <input
                  value={data.allergies}
                  onChange={(e) =>
                    setData({ ...data, allergies: e.target.value })
                  }
                  className="w-full p-3 bg-[#f7f3ec] rounded-[10px] border border-nuvel-border focus:border-nuvel-green focus:outline-none transition-all font-medium text-[13px]"
                  placeholder="Ej: Glúten, Nueces..."
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-nuvel-muted pl-1">
                Restricciones / Diagnóstico
              </label>
              <input
                value={data.restrictions}
                onChange={(e) =>
                  setData({ ...data, restrictions: e.target.value })
                }
                className="w-full p-3 bg-[#f7f3ec] rounded-[10px] border border-nuvel-border focus:border-nuvel-green focus:outline-none transition-all font-medium text-[13px]"
                placeholder="Ej: Diabetes Tipo 2..."
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-nuvel-muted pl-1">
                Alimentos que evita
              </label>
              <input
                value={data.avoidedFoods}
                onChange={(e) =>
                  setData({ ...data, avoidedFoods: e.target.value })
                }
                className="w-full p-3 bg-[#f7f3ec] rounded-[10px] border border-nuvel-border focus:border-nuvel-green focus:outline-none transition-all font-medium text-[13px]"
                placeholder="Ej: Brócoli, Cebolla..."
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-nuvel-muted pl-1">
                Preferencias y gustos
              </label>
              <textarea
                value={data.preferences}
                onChange={(e) =>
                  setData({ ...data, preferences: e.target.value })
                }
                className="w-full p-3 bg-[#f7f3ec] rounded-[10px] border border-nuvel-border focus:border-nuvel-green focus:outline-none transition-all font-medium text-[13px] min-h-[100px] resize-none"
                placeholder="Ej: Prefiere comidas calientes, le gusta el picante..."
              />
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            <button
              onClick={onCancel}
              className="flex-1 py-3 font-medium text-nuvel-muted hover:bg-[#f0f5f0] hover:text-[#2c4a2c] rounded-[10px] transition-all text-[14px]"
            >
              Cancelar
            </button>
            <button
              onClick={() => onSave({ ...patient, ...data })}
              className="flex-1 bg-nuvel-green text-[#f5f0e8] font-medium py-3 rounded-[10px] shadow-[0_2px_8px_rgba(44,74,44,0.12)] hover:opacity-90 text-[14px]"
            >
              Actualizar expediente
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const RescheduleModal = ({
  prospect,
  onClose,
  onSave,
}: RescheduleModalProps) => {
  const [message, setMessage] = useState(
    `Hola ${prospect.name}, tuvimos un conflicto de agenda. Te propongo estos horarios disponibles:\n\n1. Mañana, 10:00 AM\n2. Pasado mañana, 4:00 PM\n\n¿Alguno te funciona?`,
  );
  const [modality, setModality] = useState<"Online" | "Presencial">("Online");

  return (
    <div className="fixed inset-0 bg-[#1a1a1a]/40 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-nuvel-surface w-full max-w-md rounded-[16px] p-8 shadow-[0_8px_30px_rgba(44,74,44,0.12)] border border-nuvel-border"
      >
        <h3 className="text-[18px] font-medium text-nuvel-green-dark mb-4">
          Proponer nuevo horario
        </h3>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full p-3 mb-4 rounded-[10px] bg-[#f7f3ec] border border-nuvel-border text-[13px] font-medium text-nuvel-text h-32 focus:border-nuvel-green focus:outline-none resize-none"
        />
        <div className="flex gap-4 p-2 bg-[#f7f3ec] rounded-[10px] border border-[#e8e2d8] mb-6">
          {["Online", "Presencial"].map((m) => (
            <button
              key={m}
              onClick={() => setModality(m as any)}
              className={cn(
                "flex-grow py-2 rounded-[6px] text-[12px] font-medium transition-all",
                modality === m
                  ? "bg-white text-[#2c4a2c] shadow-[0_1px_4px_rgba(44,74,44,0.06)] border border-[#e8e2d8]"
                  : "text-[#6a7a6a]",
              )}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={onClose}
            className="px-5 py-2 text-[13px] font-medium text-nuvel-muted hover:bg-[#f0f5f0] hover:text-[#2c4a2c] rounded-[8px] transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={() => onSave(message, modality)}
            className="px-5 py-2 bg-nuvel-green text-[#f5f0e8] rounded-[8px] text-[13px] font-medium hover:opacity-90 shadow-[0_2px_8px_rgba(44,74,44,0.12)]"
          >
            Proponer
          </button>
        </div>
      </motion.div>
    </div>
  );
};

interface RescheduleModalProps {
  prospect: Prospect;
  onClose: () => void;
  onSave: (message: string, modality: "Online" | "Presencial") => void;
}

const AppView = ({
  setView,
  appTab,
  setAppTab,
  setIsLoggedIn,
  objective,
  setObjective,
  restrictions,
  setRestrictions,
  rawPlan,
  setRawPlan,
  handleGenerate,
  isGenerating,
  structuredPlan,
  setStructuredPlan,
  copyToClipboard,
  getIcon,
  error,
  isLoggedIn,
  hasUsedGuestDemo,
  selectedPatient,
  setSelectedPatient,
  patients,
  appointments,
  tasks,
  addPatient,
  updatePatient,
  addAppointment,
  brandSettings,
  setBrandSettings,
  activities,
  plansHistory,
  addPlan,
  updatePlan,
  addToast,
  prospects,
  addProspect,
  updateProspect,
  confirmProspect,
  updateAppointment,
  deleteAppointment,
  showPlanSuggestions,
  setShowPlanSuggestions,
  planMode,
  setPlanMode,
  handleHybridAction,
  showPatientDrawer,
  setShowPatientDrawer,
  drawerStep,
  setDrawerStep,
  newPatientData,
  setNewPatientData,
  fieldErrors,
  setFieldErrors,
}: AppViewProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [editingAppointment, setEditingAppointment] =
    useState<Appointment | null>(null);
  const [showTasksModal, setShowTasksModal] = useState(false);
  const [isNewPatientSelected, setIsNewPatientSelected] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [profileTab, setProfileTab] = useState<
    "resumen" | "metricas" | "historial" | "planes"
  >("resumen");
  const [dashboardFilter, setDashboardFilter] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState(false);
  const [profileNote, setProfileNote] = useState("");
  const [showMetricForm, setShowMetricForm] = useState(false);
  const [showClinicalModal, setShowClinicalModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [reschedulingProspect, setReschedulingProspect] =
    useState<Prospect | null>(null);
  const [editingClinicalContext, setEditingClinicalContext] = useState(false);

  const saveStructuredPlan = () => {
    if (!structuredPlan || !selectedPatient) {
      addToast("Selecciona un paciente antes de guardar el plan", "error");
      return;
    }

    if (structuredPlan.meals.length === 0) {
      addToast("Añade al menos una comida para guardar el plan", "error");
      return;
    }

    const newPlan: PlanHistoryItem = {
      id: Date.now().toString(),
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      date: new Date().toISOString().split("T")[0],
      content: structuredPlan,
      status: "borrador",
    };

    // Add to global history
    addPlan(newPlan);

    // Add to patient local history
    const updatedPatient = {
      ...selectedPatient,
      plans: [newPlan, ...(selectedPatient.plans || [])],
    };
    updatePatient(updatedPatient);
    addToast("Plan guardado en el expediente del paciente", "success");
  };

  const updateMeal = (idx: number, updates: Partial<Meal>) => {
    if (!structuredPlan) return;
    const newMeals = [...structuredPlan.meals];
    newMeals[idx] = { ...newMeals[idx], ...updates };
    setStructuredPlan({ ...structuredPlan, meals: newMeals });
  };

  const updateItem = (mealIdx: number, itemIdx: number, val: string) => {
    if (!structuredPlan) return;
    const newMeals = [...structuredPlan.meals];
    const newItems = [...newMeals[mealIdx].items];
    newItems[itemIdx] = val;
    newMeals[mealIdx] = { ...newMeals[mealIdx], items: newItems };
    setStructuredPlan({ ...structuredPlan, meals: newMeals });
  };

  const addItem = (mealIdx: number) => {
    if (!structuredPlan) return;
    const newMeals = [...structuredPlan.meals];
    newMeals[mealIdx].items.push("Nuevo alimento");
    setStructuredPlan({ ...structuredPlan, meals: newMeals });
  };

  const removeItem = (mealIdx: number, itemIdx: number) => {
    if (!structuredPlan) return;
    const newMeals = [...structuredPlan.meals];
    newMeals[mealIdx].items = newMeals[mealIdx].items.filter(
      (_, i) => i !== itemIdx,
    );
    setStructuredPlan({ ...structuredPlan, meals: newMeals });
  };

  const addMeal = () => {
    if (!structuredPlan) return;
    const newMeals = [
      ...structuredPlan.meals,
      { type: "Comida", time: "12:00 PM", icon: "utensils", items: [] },
    ];
    setStructuredPlan({ ...structuredPlan, meals: newMeals });
  };

  const removeMeal = (mealIdx: number) => {
    if (!structuredPlan) return;
    const newMeals = structuredPlan.meals.filter((_, i) => i !== mealIdx);
    setStructuredPlan({ ...structuredPlan, meals: newMeals });
  };

  useEffect(() => {
    if (selectedPatient) {
      setProfileNote(selectedPatient.notes);
    }
  }, [selectedPatient]);

  const filteredPatients = patients.filter((p) => {
    const matchesSearch = p.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    let matchesFilter = true;
    if (dashboardFilter === "active") matchesFilter = p.status === "Activo";
    if (dashboardFilter === "contact") {
      const hasFutureApp = appointments.some(
        (a) => a.patientName === p.name && new Date(a.date) >= new Date(),
      );
      matchesFilter = !hasFutureApp;
    }
    return matchesSearch && matchesFilter;
  });

  const dynamicStyles = {
    "--brand-primary": brandSettings.primaryColor,
    "--brand-primary-dim": brandSettings.primaryColor + "ee",
    "--brand-primary-light": brandSettings.primaryColor + "22",
    "--brand-secondary": brandSettings.secondaryColor,
  } as React.CSSProperties;

  const sidebarItems = [
    { id: "dashboard", label: "Dashboard", icon: Layout },
    { id: "prospects", label: "Solicitudes", icon: MessageCircle },
    { id: "clients", label: "Clientes", icon: Users },
    { id: "agenda", label: "Agenda", icon: CalendarDays },
    { id: "settings", label: "Ajustes", icon: Settings },
  ];

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row bg-[#f7f3ec] overflow-hidden"
      style={dynamicStyles}
    >
      {/* Mobile Header */}
      <header className="lg:hidden bg-white border-b border-[#e8e2d8] px-6 py-4 flex items-center justify-between sticky top-0 z-[60]">
        <Logo onClick={() => setView("landing")} />
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 hover:bg-[#f0f5f0] rounded-[8px] text-[#6a7a6a] transition-all"
        >
          {isMobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </header>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden fixed inset-0 bg-[#1a1a1a]/40 backdrop-blur-sm z-[70]"
          />
        )}
      </AnimatePresence>

      {/* Sidebar (Desktop & Mobile Drawer) */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-[80] w-[200px] bg-nuvel-surface border-r border-nuvel-border flex flex-col transition-transform duration-300 lg:translate-x-0 lg:sticky lg:h-screen",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="p-6 mb-2 hidden lg:block">
          <Logo onClick={() => setView("landing")} />
        </div>

        <nav className="flex-grow px-3 space-y-1 py-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setAppTab(item.id as AppTab);
                setIsMobileMenuOpen(false);
              }}
              className={cn(
                "w-full px-[10px] py-[7px] rounded-[7px] text-[13px] font-normal transition-all flex items-center gap-3 group",
                appTab === item.id
                  ? "bg-nuvel-green-bg text-nuvel-green-dark font-medium"
                  : "text-[#6a7a6a] hover:bg-nuvel-bg",
              )}
            >
              <item.icon
                className={cn(
                  "w-[14px] h-[14px]",
                  appTab === item.id ? "opacity-100" : "opacity-60",
                )}
              />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-nuvel-border">
          <div className="flex items-center gap-3 p-2 bg-nuvel-bg rounded-[8px] mb-3">
            <div className="w-8 h-8 rounded-[6px] bg-[#e8f0e8] flex items-center justify-center text-nuvel-green font-medium text-[12px]">
              DN
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-[12px] font-medium text-nuvel-green-dark truncate">
                Dr. Nutriólogo
              </span>
              <span className="text-[10px] font-normal text-nuvel-green-light leading-none">
                Plan Pro
              </span>
            </div>
          </div>
          <button
            onClick={() => {
              setIsLoggedIn(false);
              setView("landing");
            }}
            className="w-full px-[10px] py-[7px] rounded-[7px] text-[12px] font-medium text-[#9aaa9a] hover:text-[#e05a5a] transition-all flex items-center gap-3"
          >
            <LogOut className="w-[14px] h-[14px]" /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
          <AnimatePresence mode="wait">
            {/* Dashboard Section */}
            {appTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Header del dashboard */}
                <div className="flex justify-between items-end mb-6">
                  <div>
                    <h2 className="text-[18px] font-serif text-nuvel-green-dark leading-none mb-1">
                      Buenos días,{" "}
                      {brandSettings.clinicianName || "Dr. Nutriólogo"}
                    </h2>
                    <p className="text-[12px] text-nuvel-muted font-normal">
                      Resumen de hoy
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-medium text-[#7a8a7a] bg-nuvel-cream-chip px-3 py-1 rounded-[20px] border border-nuvel-border text-center">
                      {new Date().toLocaleDateString("es-ES", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </p>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: "Citas Hoy",
                      value: appointments
                        .filter(
                          (a) =>
                            a.date === new Date().toISOString().split("T")[0],
                        )
                        .length.toString(),
                      icon: Calendar,
                      tab: "agenda",
                      filter: "today",
                      trend: "+12%",
                    },
                    {
                      label: "Solicitudes",
                      value: prospects
                        .filter((p) =>
                          ["Nuevo", "Pendiente"].includes(p.status),
                        )
                        .length.toString(),
                      icon: MessageCircle,
                      tab: "prospects",
                      filter: null,
                      trend: "En espera",
                    },
                    {
                      label: "Planes Creados",
                      value: plansHistory.length.toString(),
                      icon: FileText,
                      tab: "plans",
                      filter: null,
                      trend: "Auditados",
                    },
                    {
                      label: "Tareas",
                      value: tasks
                        .filter((t) => !t.completed)
                        .length.toString(),
                      icon: List,
                      tab: "dashboard",
                      action: () => setShowTasksModal(true),
                      trend: "Pendientes",
                    },
                  ].map((metric, i) => (
                    <div
                      key={i}
                      onClick={() => {
                        if (metric.action) {
                          metric.action();
                        } else if (metric.tab) {
                          setAppTab(metric.tab as AppTab);
                          setDashboardFilter(metric.filter || null);
                        }
                      }}
                      className="bg-nuvel-surface p-[14px] rounded-[10px] border border-nuvel-border shadow-[0_1px_8px_rgba(44,74,44,0.06)] hover:border-nuvel-green-light transition-all cursor-pointer flex flex-col justify-between"
                    >
                      <div className="flex justify-between items-center mb-5">
                        <div className="p-1.5 rounded-[7px] bg-nuvel-green-bg text-nuvel-green">
                          <metric.icon className="w-[28px] h-[28px]" />
                        </div>
                        <span className="text-[9px] font-medium text-[#7a8a7a] bg-nuvel-border-soft rounded-[10px] px-2 py-0.5">
                          {metric.trend}
                        </span>
                      </div>
                      <div>
                        <p className="text-[10px] font-medium text-nuvel-muted mb-1">
                          {metric.label}
                        </p>
                        <p className="text-[22px] font-medium text-nuvel-green-dark leading-none">
                          {metric.value}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Appointments List */}
                  <div className="lg:col-span-12 xl:col-span-8 space-y-6">
                    <div className="bg-nuvel-surface rounded-[10px] border border-nuvel-border overflow-hidden flex flex-col">
                      <div className="px-4 py-2 border-b border-nuvel-border-soft flex justify-between items-center">
                        <h3 className="text-[11px] text-nuvel-muted font-medium">
                          Control de citas del día
                        </h3>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setAppTab("agenda")}
                            className="text-[10px] bg-nuvel-green-bg text-nuvel-green px-2 py-0.5 rounded-[6px] transition-all"
                          >
                            Ver agenda
                          </button>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        {appointments.filter(
                          (a) =>
                            a.date === new Date().toISOString().split("T")[0],
                        ).length > 0 ? (
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr>
                                <th className="px-4 py-2 font-medium text-[11px] text-nuvel-muted">
                                  Paciente
                                </th>
                                <th className="px-4 py-2 font-medium text-[11px] text-nuvel-muted">
                                  Modalidad / Hora
                                </th>
                                <th className="px-4 py-2 font-medium text-[11px] text-nuvel-muted text-right">
                                  Estatus operativo
                                </th>
                                <th className="px-4 py-2 w-10"></th>
                              </tr>
                            </thead>
                            <tbody>
                              {appointments
                                .filter(
                                  (a) =>
                                    a.date ===
                                    new Date().toISOString().split("T")[0],
                                )
                                .map((app) => (
                                  <tr
                                    key={app.id}
                                    className="border-b border-nuvel-border-soft group cursor-pointer hover:bg-nuvel-bg"
                                    onClick={() => {
                                      const p = patients.find(
                                        (pat) => pat.name === app.patientName,
                                      );
                                      if (p) {
                                        setSelectedPatient(p);
                                        setAppTab("clients");
                                        setProfileTab("resumen");
                                      }
                                    }}
                                  >
                                    <td className="px-4 py-2">
                                      <div className="flex items-center gap-3">
                                        <div className="w-[26px] h-[26px] rounded-[6px] bg-nuvel-green-bg flex items-center justify-center text-[9px] text-nuvel-green">
                                          {app.patientName
                                            .split(" ")
                                            .map((n) => n[0])
                                            .join("")}
                                        </div>
                                        <span className="font-medium text-[12px] text-nuvel-green-dark">
                                          {app.patientName}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="px-4 py-2">
                                      <div className="flex flex-col">
                                        <span className="text-[11px] font-medium text-nuvel-green mb-0.5">
                                          {app.time}
                                        </span>
                                        <span className="text-[10px] text-nuvel-muted">
                                          {app.type}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="px-4 py-2 text-right">
                                      <span
                                        className={cn(
                                          "px-2 py-0.5 rounded-[10px] text-[9px]",
                                          app.status === "Confirmada"
                                            ? "bg-[#e8f5e8] text-[#2c6a2c]"
                                            : "bg-[#fef3e8] text-[#8a5a1a]",
                                        )}
                                      >
                                        {app.status}
                                      </span>
                                    </td>
                                    <td className="px-4 py-2 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                                      <div className="p-1 hover:bg-[#f0f5f0] rounded transition-colors inline-block">
                                        <ChevronRight className="w-3.5 h-3.5 text-nuvel-green" />
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-10 opacity-70">
                            <Calendar className="w-6 h-6 text-[#9aaa9a] mb-2" />
                            <p className="text-[13px] text-[#9aaa9a] font-medium">
                              Sin citas programadas para hoy
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-nuvel-surface rounded-[10px] border border-nuvel-border overflow-hidden">
                      <div className="px-4 py-2 border-b border-nuvel-border-soft flex justify-between items-center bg-white">
                        <h3 className="text-[11px] font-medium text-nuvel-green-dark">
                          Alertas de continuidad
                        </h3>
                        <div className="flex items-center gap-1.5">
                          <div className="w-[5px] h-[5px] rounded-full bg-[#e05a5a]" />
                          <span className="text-[10px] font-medium text-[#e05a5a]">
                            PRIORIDAD ALTA
                          </span>
                        </div>
                      </div>
                      <div className="divide-y divide-nuvel-border-soft">
                        {patients
                          .filter(
                            (p) =>
                              !appointments.some(
                                (a) =>
                                  a.patientName === p.name &&
                                  new Date(a.date) >= new Date(),
                              ),
                          )
                          .slice(0, 3)
                          .map((p) => (
                            <div
                              key={p.id}
                              className="flex items-center justify-between px-4 py-2 hover:bg-nuvel-bg transition-colors cursor-pointer group"
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-[26px] h-[26px] rounded-[6px] bg-nuvel-green-bg flex items-center justify-center text-nuvel-green font-medium text-[9px]">
                                  {p.name[0]}
                                </div>
                                <div>
                                  <p className="text-[12px] font-medium text-nuvel-green-dark leading-tight">
                                    {p.name}
                                  </p>
                                  <p className="text-[10px] text-nuvel-muted">
                                    Venció: {p.lastAppointment}
                                  </p>
                                </div>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedPatient(p);
                                  setAppTab("clients");
                                  setProfileTab("resumen");
                                }}
                                className="p-1.5 hover:bg-[#f0f5f0] text-nuvel-green rounded transition-all opacity-0 group-hover:opacity-100"
                              >
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Activity & Tasks */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className="bg-nuvel-surface rounded-[10px] border border-nuvel-border flex flex-col h-full max-h-[400px]">
                      <div className="px-4 py-3 border-b border-nuvel-border-soft flex justify-between items-center">
                        <h3 className="text-[11px] font-medium text-nuvel-green-dark">
                          Log de actividad clínica
                        </h3>
                        <Activity className="w-[14px] h-[14px] text-nuvel-green" />
                      </div>
                      <div className="flex-grow overflow-y-auto px-4 py-3 space-y-4 no-scrollbar">
                        {activities.map((activity) => (
                          <div
                            key={activity.id}
                            className="flex gap-2 items-start relative pb-2"
                          >
                            <div className="w-[5px] h-[5px] rounded-full bg-nuvel-green-light mt-1.5 shrink-0" />
                            <div className="flex flex-col min-w-0">
                              <p className="text-[11px] font-medium text-nuvel-green-dark leading-tight">
                                {activity.title}
                              </p>
                              <p className="text-[10px] text-nuvel-muted truncate">
                                {activity.description}
                              </p>
                              <p className="text-[9px] text-[#b0a898] mt-0.5">
                                {activity.time}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-nuvel-surface p-4 rounded-[10px] border border-nuvel-border">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[11px] font-medium text-nuvel-green-dark">
                          Pendientes rápidos
                        </h3>
                        <div className="px-2 py-0.5 bg-nuvel-cream-chip text-[#7a8a7a] text-[9px] font-medium rounded-[10px]">
                          {tasks.filter((t) => !t.completed).length} Hoy
                        </div>
                      </div>
                      <div className="space-y-2">
                        {tasks.slice(0, 3).map((task) => (
                          <div
                            key={task.id}
                            className="flex items-center gap-3 p-2 group hover:bg-nuvel-bg rounded-[8px] transition-all cursor-pointer"
                          >
                            <button
                              className={cn(
                                "w-4 h-4 rounded border flex items-center justify-center transition-all shrink-0",
                                task.completed
                                  ? "bg-primary border-[#3d6b3d] text-[#f5f0e8]"
                                  : "border-[#e8e2d8] group-hover:border-primary",
                              )}
                            >
                              {task.completed && (
                                <Check className="w-2.5 h-2.5" />
                              )}
                            </button>
                            <span
                              className={cn(
                                "text-[12px] font-medium truncate",
                                task.completed
                                  ? "text-nuvel-muted/60 line-through"
                                  : "text-on-surface",
                              )}
                            >
                              {task.title}
                            </span>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => setShowTasksModal(true)}
                        className="w-full mt-4 py-2 text-[10px] font-medium text-nuvel-green hover:bg-nuvel-green-bg border border-nuvel-green-light rounded-[8px] transition-all"
                      >
                        Gestionar tareas
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Prospects Section */}
            {appTab === "prospects" && (
              <ProspectsView
                prospects={prospects}
                confirmProspect={confirmProspect}
                updateProspect={updateProspect}
                setAppTab={setAppTab}
                addToast={addToast}
                onReschedule={(p) => {
                  setReschedulingProspect(p);
                  setShowRescheduleModal(true);
                }}
              />
            )}

            {/* Clients List Section */}
            {appTab === "clients" && (
              <motion.div
                key="clients"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex items-center gap-4">
                    <h2 className="text-[18px] font-serif text-nuvel-green-dark leading-none">
                      Pacientes
                    </h2>
                    {dashboardFilter && (
                      <span className="flex items-center gap-2 px-2 py-0.5 bg-nuvel-cream-chip text-[#7a8a7a] text-[10px] font-medium rounded-[10px]">
                        {dashboardFilter === "active"
                          ? "Filtrado: Activos"
                          : "Filtrado: Contacto"}
                        <button
                          onClick={() => setDashboardFilter(null)}
                          className="hover:text-[#e05a5a] transition-colors"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setDrawerStep(1);
                      setNewPatientData({
                        name: "",
                        age: "",
                        isApproxAge: false,
                        weight: "",
                        isApproxWeight: false,
                        height: "",
                        isApproxHeight: false,
                        fatPercentage: "",
                        isApproxFat: false,
                        objective: "",
                        restrictions: [],
                        customRestriction: "",
                        allergies: "",
                        avoidedFoods: "",
                        notes: "",
                        email: "",
                        phone: "",
                        nextAppointmentDate: "",
                        sex: "Femenino",
                      });
                      setFieldErrors({});
                      setShowPatientDrawer(true);
                    }}
                    className="bg-nuvel-green text-[#f5f0e8] font-medium py-2 px-4 rounded-[7px] text-[12px] flex items-center gap-2 transition-opacity hover:opacity-90"
                  >
                    <Plus className="w-3.5 h-3.5" /> Nuevo paciente
                  </button>
                </div>

                <PatientDrawer
                  isOpen={showPatientDrawer}
                  onClose={() => setShowPatientDrawer(false)}
                  step={drawerStep}
                  setStep={setDrawerStep}
                  data={newPatientData}
                  setData={setNewPatientData}
                  errors={fieldErrors}
                  setErrors={setFieldErrors}
                  onSave={() => {
                    const {
                      name,
                      email,
                      phone,
                      objective,
                      age,
                      weight,
                      height,
                      fatPercentage,
                      isApproxAge,
                      isApproxWeight,
                      isApproxHeight,
                      isApproxFat,
                      restrictions,
                      customRestriction,
                      allergies,
                      avoidedFoods,
                      notes,
                      nextAppointmentDate,
                    } = newPatientData;

                    if (!email && !phone) {
                      setFieldErrors({ contact: true });
                      return;
                    }

                    const patientId = Date.now().toString();
                    const finalRestrictions = [...restrictions];
                    if (customRestriction)
                      finalRestrictions.push(customRestriction);

                    const newPatient: Patient = {
                      id: patientId,
                      name,
                      email,
                      phone,
                      objective:
                        objective === "Personalizado"
                          ? (newPatientData as any).customObjective
                          : objective,
                      status: "Activo",
                      lastAppointment: "Recién registrado",
                      nextAppointment: nextAppointmentDate || "Sin programar",
                      restrictions: finalRestrictions.join(", ") || "Ninguna",
                      allergies,
                      avoidedFoods,
                      notes,
                      age: age || "-",
                      weight: weight ? `${weight} kg` : "-",
                      height: height ? `${height} m` : "-",
                      fatPercentage,
                      isApproxAge,
                      isApproxWeight,
                      isApproxHeight,
                      isApproxFat,
                      progress: weight
                        ? [
                            {
                              date: new Date().toISOString().split("T")[0],
                              weight: parseFloat(weight),
                            },
                          ]
                        : [],
                      history: [],
                      plans: [],
                    };

                    addPatient(newPatient);

                    if (nextAppointmentDate) {
                      addAppointment({
                        id: (Date.now() + 1).toString(),
                        patientName: name,
                        date: nextAppointmentDate,
                        time: "09:00 AM",
                        type: "Consulta inicial",
                        status: "Confirmada",
                      });
                    }

                    setShowPatientDrawer(false);
                    addToast("Paciente registrado correctamente", "success");
                  }}
                />

                <div className="flex gap-4">
                  <div className="flex-grow relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-nuvel-muted" />
                    <input
                      type="text"
                      placeholder="Identificador o nombre..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-nuvel-surface rounded-[7px] border border-nuvel-border focus:border-nuvel-green-light outline-none transition-all text-[13px] font-normal"
                    />
                  </div>
                  <button className="px-4 py-2 bg-nuvel-surface rounded-[7px] border border-nuvel-border text-nuvel-text font-medium text-[12px] flex items-center gap-2 hover:bg-nuvel-bg transition-all">
                    <Filter className="w-4 h-4" /> Parámetros
                  </button>
                </div>

                <div className="bg-nuvel-surface rounded-[10px] border border-nuvel-border overflow-hidden min-h-[400px]">
                  <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#f7f3ec]">
                        <tr>
                          <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted border-b border-nuvel-border-soft">
                            Expediente / Identidad
                          </th>
                          <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft">
                            Estatus Clínico
                          </th>
                          <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft">
                            Diagnóstico / Objetivo
                          </th>
                          <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft">
                            Actividad Reciente
                          </th>
                          <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft text-right">
                            Mantenimiento
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-nuvel-border-soft">
                        {filteredPatients.map((patient) => (
                          <tr
                            key={patient.id}
                            className="hover:bg-nuvel-bg group transition-colors cursor-pointer"
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-[26px] h-[26px] rounded-[6px] bg-nuvel-green-bg flex items-center justify-center text-[10px] font-medium text-nuvel-green">
                                  {patient.id.slice(-4)}
                                </div>
                                <div className="flex flex-col">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-medium text-[12px] text-nuvel-green-dark leading-tight">
                                      {patient.name}
                                    </span>
                                    {(patient.isApproxHeight ||
                                      patient.isApproxWeight ||
                                      patient.isApproxFat ||
                                      patient.isApproxAge) && (
                                      <div
                                        title="Tiene datos por verificar"
                                        className="cursor-help"
                                      >
                                        <AlertCircle className="w-3 h-3 text-orange-500" />
                                      </div>
                                    )}
                                  </div>
                                  <span className="text-[10px] text-nuvel-muted leading-tight">
                                    {patient.email}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={cn(
                                  "px-2 py-0.5 rounded-[10px] text-[9px]",
                                  patient.status === "Activo"
                                    ? "bg-[#e8f5e8] text-[#2c6a2c]"
                                    : "bg-[#fef3e8] text-[#8a5a1a]",
                                )}
                              >
                                {patient.status}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-[11px] text-nuvel-text leading-none">
                                {patient.objective}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-col">
                                <span className="text-[11px] text-nuvel-green-dark leading-none">
                                  {patient.lastAppointment}
                                </span>
                                <span
                                  className={cn(
                                    "text-[10px] mt-1 font-medium",
                                    patient.nextAppointment === "Sin programar"
                                      ? "text-[#b0a898]"
                                      : "text-nuvel-green",
                                  )}
                                >
                                  {patient.nextAppointment}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <button
                                  onClick={() => {
                                    setSelectedPatient(patient);
                                    setProfileTab("resumen");
                                    setAppTab("client-profile");
                                  }}
                                  className="p-1.5 hover:bg-nuvel-green-bg text-nuvel-green rounded-[6px] transition-colors"
                                  title="Consultar Historial"
                                >
                                  <FileText className="w-[14px] h-[14px]" />
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedPatient(patient);
                                    setAppTab("agenda");
                                    setShowAppointmentForm(true);
                                  }}
                                  className="p-1.5 hover:bg-nuvel-green-bg text-nuvel-green rounded-[6px] transition-colors"
                                  title="Agendar nueva sesión"
                                >
                                  <Calendar className="w-[14px] h-[14px]" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Client Profile Section */}
            {appTab === "client-profile" && selectedPatient && (
              <motion.div
                key="client-profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setAppTab("clients")}
                    className="flex items-center gap-1 text-[13px] font-serif text-nuvel-green-dark hover:opacity-80 transition-opacity"
                  >
                    ← Expediente Clínico
                  </button>
                </div>

                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Patient Info Sidebar */}
                  <div className="lg:w-72 shrink-0 space-y-4">
                    <div className="bg-nuvel-surface p-5 rounded-[10px] border border-nuvel-border text-center">
                      <div className="w-[64px] h-[64px] rounded-[10px] bg-nuvel-green-bg flex items-center justify-center text-nuvel-green font-medium text-[20px] mx-auto mb-3">
                        {selectedPatient.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <h3 className="text-[15px] font-serif text-nuvel-green-dark mb-2">
                        {selectedPatient.name}
                      </h3>
                      <div className="flex items-center justify-center gap-2 mb-6">
                        <span className="bg-[#e8f5e8] text-[#2c6a2c] px-2 py-0.5 rounded-[10px] text-[10px] font-medium">
                          {selectedPatient.status}
                        </span>
                        <span className="bg-nuvel-cream-chip text-[#7a8a7a] px-2 py-0.5 rounded-[10px] text-[10px] font-medium">
                          ID-{selectedPatient.id.slice(-4)}
                        </span>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-nuvel-border-soft text-left">
                        <div className="flex items-center gap-3">
                          <div className="p-1.5">
                            <Smartphone className="w-[14px] h-[14px] text-nuvel-green-light" />
                          </div>
                          <div>
                            <p className="text-[12px] text-nuvel-text">
                              {selectedPatient.phone || "N/D"}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="p-1.5">
                            <Mail className="w-[14px] h-[14px] text-nuvel-green-light" />
                          </div>
                          <div>
                            <p className="text-[12px] text-nuvel-text truncate max-w-[150px]">
                              {selectedPatient.email || "N/D"}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 space-y-2">
                        <button
                          onClick={() => {
                            setObjective(selectedPatient.objective);
                            setRestrictions(selectedPatient.restrictions);
                            setAppTab("plans");
                          }}
                          className="w-full bg-nuvel-green text-[#f5f0e8] font-medium py-2.5 rounded-[8px] text-[13px] shadow-sm transition-all flex items-center justify-center gap-2 hover:opacity-90"
                        >
                          <Sparkles className="w-[14px] h-[14px]" /> Dictar Plan
                          AI
                        </button>
                        <button
                          onClick={() => setAppTab("clients")}
                          className="w-full py-2 bg-transparent text-nuvel-green font-medium rounded-[8px] text-[13px] border border-nuvel-green transition-all hover:bg-nuvel-green-bg"
                        >
                          Volver a pacientes
                        </button>
                      </div>
                    </div>

                    <div className="bg-nuvel-surface p-4 rounded-[10px] border border-nuvel-border">
                      <h4 className="text-[11px] font-medium text-nuvel-muted tracking-[0.04em] mb-2">
                        Observaciones
                      </h4>
                      <p className="text-[12px] text-nuvel-text italic">
                        "{selectedPatient.notes}"
                      </p>
                    </div>
                  </div>

                  {/* Main Content Area with Tabs */}
                  <div className="flex-grow space-y-4">
                    <div className="bg-[#f0ece4] p-[3px] rounded-[8px] inline-flex gap-1">
                      {(
                        ["resumen", "metricas", "historial", "planes"] as const
                      ).map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setProfileTab(tab)}
                          className={cn(
                            "px-4 py-1.5 capitalize transition-all",
                            profileTab === tab
                              ? "bg-white text-nuvel-green-dark font-medium rounded-[6px] text-[12px]"
                              : "text-nuvel-muted text-[12px] hover:text-nuvel-text",
                          )}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    {/* Tab Content */}
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                      {profileTab === "resumen" && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className="bg-nuvel-surface p-5 rounded-[10px] border border-nuvel-border space-y-6">
                            <div className="flex justify-between items-center">
                              <h4 className="text-[11px] font-medium text-nuvel-green-dark">
                                Protocolo Clínico
                              </h4>
                              <button
                                onClick={() => setShowClinicalModal(true)}
                                className="px-2 py-1 text-[10px] font-medium text-nuvel-green bg-nuvel-green-bg rounded-[6px] transition-all hover:bg-nuvel-green/10"
                              >
                                Editar perfil
                              </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="p-3 rounded-[8px] border border-nuvel-border-soft bg-nuvel-bg">
                                <span className="text-[10px] font-medium text-nuvel-muted block mb-1 tracking-[0.04em]">
                                  Alergias
                                </span>
                                <p className="text-[13px] text-nuvel-text">
                                  {selectedPatient.allergies ||
                                    "Ninguna reportada"}
                                </p>
                              </div>
                              <div className="p-3 rounded-[8px] border border-nuvel-border-soft bg-nuvel-bg">
                                <span className="text-[10px] font-medium text-nuvel-muted block mb-1 tracking-[0.04em]">
                                  Exclusiones
                                </span>
                                <p className="text-[13px] text-nuvel-text">
                                  {selectedPatient.avoidedFoods ||
                                    "Ninguna reportada"}
                                </p>
                              </div>
                              <div className="p-3 rounded-[8px] border border-nuvel-border-soft bg-nuvel-bg">
                                <span className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] block mb-1">
                                  Patologías
                                </span>
                                <p className="text-[13px] text-nuvel-text">
                                  {selectedPatient.restrictions ||
                                    "Ninguna reportada"}
                                </p>
                              </div>
                              <div className="p-3 rounded-[8px] border border-nuvel-border-soft bg-nuvel-bg">
                                <span className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] block mb-1">
                                  Preferencias
                                </span>
                                <p className="text-[13px] text-nuvel-text">
                                  {selectedPatient.preferences ||
                                    "Ninguna reportada"}
                                </p>
                              </div>
                            </div>
                            <div className="p-4 rounded-[8px] border border-nuvel-green-light bg-[#f0f5f0]">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-[5px] h-[5px] rounded-full bg-nuvel-green" />
                                <span className="text-[10px] font-medium text-nuvel-green">
                                  Objetivo estratégico
                                </span>
                              </div>
                              <p className="text-[13px] font-medium text-nuvel-green-dark">
                                {selectedPatient.objective}
                              </p>
                            </div>
                          </div>

                          <div className="bg-nuvel-surface p-5 rounded-[10px] border border-nuvel-border space-y-6">
                            <h4 className="text-[11px] font-medium text-nuvel-green-dark">
                              Indicadores bio-antropométricos
                            </h4>
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="p-4 rounded-[8px] border border-nuvel-border-soft bg-nuvel-bg transition-all hover:border-nuvel-green-light relative group">
                                    <span className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] block mb-1">
                                      Peso
                                    </span>
                                    <span
                                      className={cn(
                                        "text-[20px] font-medium",
                                        selectedPatient.isApproxWeight
                                          ? "text-orange-500"
                                          : "text-nuvel-green",
                                      )}
                                    >
                                      {selectedPatient.weight}
                                    </span>
                                    {selectedPatient.isApproxWeight && (
                                      <div className="mt-1 flex items-center gap-1">
                                        <span className="inline-flex px-1.5 py-0.5 rounded-[4px] bg-[#fef3e8] text-[#c87a3a] text-[8px] border border-[#e8c0a0] font-medium">
                                          ⚠ Aproximado
                                        </span>
                                      </div>
                                    )}
                                    <div className="absolute bottom-2 right-3 opacity-0 group-hover:opacity-60 transition-opacity">
                                      <ArrowUpRight className="w-[14px] h-[14px] text-nuvel-green" />
                                    </div>
                                  </div>
                                  <div className="p-4 rounded-[8px] border border-nuvel-border-soft bg-nuvel-bg">
                                    <span className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] block mb-1">
                                      Estatura
                                    </span>
                                    <span
                                      className={cn(
                                        "text-[20px] font-medium",
                                        selectedPatient.isApproxHeight
                                          ? "text-orange-500"
                                          : "text-nuvel-green-dark",
                                      )}
                                    >
                                      {selectedPatient.height}
                                    </span>
                                    {selectedPatient.isApproxHeight && (
                                      <div className="mt-1 flex items-center gap-1">
                                        <span className="inline-flex px-1.5 py-0.5 rounded-[4px] bg-[#fef3e8] text-[#c87a3a] text-[8px] border border-[#e8c0a0] font-medium">
                                          ⚠ Aproximado
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                  <div className="p-4 rounded-[8px] border border-nuvel-border-soft bg-nuvel-bg transition-all hover:border-nuvel-green-light relative group">
                                    <span className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] block mb-1">
                                      % Grasa
                                    </span>
                                    <span
                                      className={cn(
                                        "text-[20px] font-medium",
                                        selectedPatient.isApproxFat
                                          ? "text-orange-500"
                                          : "text-nuvel-green",
                                      )}
                                    >
                                      {selectedPatient.fatPercentage
                                        ? `${selectedPatient.fatPercentage}%`
                                        : "N/D"}
                                    </span>
                                    {selectedPatient.isApproxFat && (
                                      <div className="mt-1 flex items-center gap-1">
                                        <span className="inline-flex px-1.5 py-0.5 rounded-[4px] bg-[#fef3e8] text-[#c87a3a] text-[8px] border border-[#e8c0a0] font-medium">
                                          ⚠ Aproximado
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                  <div className="p-4 rounded-[8px] border border-nuvel-border-soft bg-nuvel-bg">
                                    <span className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] block mb-1">
                                      % Músculo
                                    </span>
                                    <span className="text-[20px] font-medium text-nuvel-green">
                                      42.1
                                    </span>
                                  </div>
                                </div>
                              <div className="mt-8 pt-6 border-t border-nuvel-border-soft">
                              <div className="flex justify-between items-center mb-4">
                                <span className="text-[11px] font-medium text-nuvel-muted tracking-[0.04em]">
                                  IMC
                                </span>
                                <span className="text-[15px] font-medium text-nuvel-green">
                                  24.2{" "}
                                  <span className="text-[11px] text-[#7a8a7a]">
                                    (Normal)
                                  </span>
                                </span>
                              </div>
                              <div className="w-full h-1.5 bg-[#f0ece4] rounded-full overflow-hidden flex">
                                <div className="h-full bg-blue-300 w-[20%]" />
                                <div className="h-full bg-nuvel-green w-[30%]" />
                                <div className="h-full bg-[#f4a261] w-[25%]" />
                                <div className="h-full bg-[#e05a5a] w-[25%]" />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {profileTab === "metricas" && (
                        <div className="space-y-6">
                          <div className="bg-nuvel-surface p-6 rounded-[10px] border border-nuvel-border">
                            <div className="flex justify-between items-center mb-8">
                              <div>
                                <h4 className="text-[11px] font-medium text-nuvel-green-dark">
                                  Cinética antropométrica
                                </h4>
                                <p className="text-[12px] text-nuvel-muted mt-1">
                                  Evolución longitudinal de parámetros físicos
                                </p>
                              </div>
                              <div className="flex gap-2 print:hidden">
                                <button
                                  onClick={() => setShowMetricForm(true)}
                                  className="bg-nuvel-green text-[#f5f0e8] px-3 py-1.5 rounded-[7px] text-[12px] font-medium flex items-center gap-2 transition-opacity hover:opacity-90"
                                >
                                  <Plus className="w-[14px] h-[14px]" />{" "}
                                  Registrar parámetro
                                </button>
                              </div>
                            </div>

                            {showMetricForm && (
                              <div className="mb-8 animate-in fade-in slide-in-from-top-4">
                                <MetricForm
                                  onCancel={() => setShowMetricForm(false)}
                                  onAdd={(newMetric) => {
                                    if (!selectedPatient) return;
                                    const updatedPatient = {
                                      ...selectedPatient,
                                      progress: [
                                        ...selectedPatient.progress,
                                        newMetric,
                                      ].sort(
                                        (a, b) =>
                                          new Date(a.date).getTime() -
                                          new Date(b.date).getTime(),
                                      ),
                                    };
                                    updatePatient(updatedPatient);
                                    setShowMetricForm(false);
                                    addToast(
                                      "Métrica validada y guardada",
                                      "success",
                                    );
                                  }}
                                />
                              </div>
                            )}

                            <div className="h-64 flex items-end gap-2 px-2">
                              {selectedPatient.progress.length > 0 ? (
                                selectedPatient.progress.map((m, i) => (
                                  <div
                                    key={i}
                                    className="flex-grow flex flex-col items-center gap-3 group"
                                  >
                                    <div className="relative w-full h-full flex flex-col justify-end">
                                      <div
                                        className="w-full bg-[#e8f0e8] rounded-t-[4px] hover:bg-nuvel-green transition-all"
                                        style={{
                                          height: `${(m.weight || 0) / 1.5}%`,
                                        }}
                                      />
                                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-nuvel-green-dark text-[#f5f0e8] text-[10px] font-medium px-2 py-1 rounded-[4px] opacity-0 group-hover:opacity-100 transition-all z-10 pointer-events-none">
                                        {m.weight}kg
                                      </div>
                                    </div>
                                    <div className="text-center">
                                      <p className="text-[10px] text-nuvel-muted tracking-[0.04em]">
                                        {m.date
                                          .split("-")
                                          .slice(1)
                                          .reverse()
                                          .join("/")}
                                      </p>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <div className="w-full h-full flex items-center justify-center border border-dashed border-nuvel-border rounded-[8px]">
                                  <p className="text-[12px] text-[#9aaa9a]">
                                    Sin registros en este período.
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[
                              {
                                label: "Último peso",
                                value:
                                  selectedPatient.progress[
                                    selectedPatient.progress.length - 1
                                  ]?.weight || "-",
                                unit: "kg",
                                color: "text-nuvel-green-dark",
                              },
                              {
                                label: "Índice de grasa",
                                value:
                                  selectedPatient.progress[
                                    selectedPatient.progress.length - 1
                                  ]?.fatPercentage || "-",
                                unit: "%",
                                color: "text-[#e05a5a]",
                              },
                              {
                                label: "Circunferencia",
                                value:
                                  selectedPatient.progress[
                                    selectedPatient.progress.length - 1
                                  ]?.waist || "-",
                                unit: "cm",
                                color: "text-[#9aaa9a]",
                              },
                            ].map((item, idx) => (
                              <div
                                key={idx}
                                className="bg-nuvel-surface p-4 rounded-[10px] border border-nuvel-border text-center"
                              >
                                <p className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] mb-1">
                                  {item.label}
                                </p>
                                <p
                                  className={cn(
                                    "text-[24px] font-medium",
                                    item.color,
                                  )}
                                >
                                  {item.value}
                                  <span className="text-[11px] text-nuvel-muted ml-1">
                                    {item.unit}
                                  </span>
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {profileTab === "historial" && (
                        <div className="bg-nuvel-surface rounded-[10px] border border-nuvel-border overflow-hidden">
                          <div className="divide-y divide-nuvel-border-soft">
                            {selectedPatient.history.length > 0 ? (
                              selectedPatient.history.map((h, i) => (
                                <div
                                  key={i}
                                  className="p-5 hover:bg-nuvel-bg transition-colors group cursor-pointer"
                                >
                                  <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-3">
                                      <div className="p-1.5 bg-nuvel-green-bg text-nuvel-green rounded-[6px]">
                                        <History className="w-[14px] h-[14px]" />
                                      </div>
                                      <div>
                                        <p className="text-[11px] font-medium text-nuvel-green leading-none mb-1">
                                          {h.type}
                                        </p>
                                        <p className="text-[10px] text-nuvel-muted leading-none">
                                          {h.date}
                                        </p>
                                      </div>
                                    </div>
                                    <button className="p-1 text-nuvel-muted hover:text-nuvel-green transition-all opacity-0 group-hover:opacity-100">
                                      <ArrowUpRight className="w-[14px] h-[14px]" />
                                    </button>
                                  </div>
                                  <p className="text-[13px] text-nuvel-text leading-relaxed">
                                    {h.notes}
                                  </p>
                                </div>
                              ))
                            ) : (
                              <div className="p-16 text-center">
                                <History className="w-[32px] h-[32px] text-[#e8e2d8] mx-auto mb-3" />
                                <p className="text-[12px] text-[#7a8a7a]">
                                  Sin registros en este período.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {profileTab === "planes" && (
                        <div className="space-y-4">
                          <div className="bg-nuvel-surface p-5 rounded-[10px] border border-nuvel-border">
                            <div className="flex justify-between items-center mb-0">
                              <div>
                                <h4 className="text-[11px] font-medium text-nuvel-green-dark">
                                  Planes nutricionales
                                </h4>
                                <p className="text-[12px] text-nuvel-muted mt-1">
                                  Archivo de planes estructurados del paciente
                                </p>
                              </div>
                              <button
                                onClick={() => {
                                  setObjective(selectedPatient.objective);
                                  setRestrictions(selectedPatient.restrictions);
                                  setStructuredPlan(null);
                                  setAppTab("plans");
                                }}
                                className="bg-nuvel-green text-[#f5f0e8] font-medium py-2 px-4 rounded-[8px] text-[12px] flex items-center gap-2 hover:opacity-90 transition-all"
                              >
                                <Plus className="w-[14px] h-[14px]" /> Generar
                                plan
                              </button>
                            </div>
                          </div>

                          {selectedPatient.plans &&
                          selectedPatient.plans.length > 0 ? (
                            <div className="bg-nuvel-surface rounded-[10px] border border-nuvel-border overflow-hidden">
                              <table className="w-full text-left border-collapse">
                                <thead className="bg-[#f7f3ec]">
                                  <tr>
                                    <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft">
                                      Fecha
                                    </th>
                                    <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft">
                                      Estrategia
                                    </th>
                                    <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft">
                                      Estado
                                    </th>
                                    <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft text-right">
                                      Acciones
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-nuvel-border-soft">
                                  {selectedPatient.plans.map((plan) => (
                                    <tr
                                      key={plan.id}
                                      className="hover:bg-nuvel-bg group transition-colors"
                                    >
                                      <td className="px-4 py-3 text-[12px] text-nuvel-text">
                                        {plan.date}
                                      </td>
                                      <td className="px-4 py-3">
                                        <div className="flex flex-col">
                                          <span className="text-[12px] font-medium text-nuvel-green-dark leading-none mb-1">
                                            Plan nutricional v
                                            {plan.id.slice(-1)}
                                          </span>
                                          <span className="text-[10px] text-nuvel-muted leading-none">
                                            {selectedPatient.objective}
                                          </span>
                                        </div>
                                      </td>
                                      <td className="px-4 py-3">
                                        <span className="text-[9px] px-2 py-0.5 bg-[#e8f5e8] text-[#2c6a2c] rounded-[10px]">
                                          Enviado
                                        </span>
                                      </td>
                                      <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                          <button className="p-1.5 hover:bg-nuvel-green-bg rounded-[6px] text-nuvel-green transition-colors">
                                            <Eye className="w-[14px] h-[14px]" />
                                          </button>
                                          <button className="p-1.5 hover:bg-nuvel-green-bg rounded-[6px] text-[#7a8a7a] transition-colors">
                                            <Download className="w-[14px] h-[14px]" />
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div className="p-12 text-center border bg-nuvel-bg border-dashed border-nuvel-border-soft rounded-[10px]">
                              <Sparkles className="w-[32px] h-[32px] text-[#a8c5a0] mx-auto mb-3" />
                              <p className="text-[12px] text-[#2c4a2c] font-medium mb-1">
                                Sin historial de planes
                              </p>
                              <p className="text-[11px] text-[#7a8a7a]">
                                No se han generado planes para este expediente.
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {appTab === "agenda" && (
              <motion.div
                key="agenda"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h2 className="text-[18px] font-serif text-nuvel-green-dark leading-none">
                      Agenda clínica
                    </h2>
                    <p className="text-[11px] text-nuvel-muted mt-1.5">
                      Planificación semanal de consultas
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAppointmentForm(true)}
                    className="bg-nuvel-green text-[#f5f0e8] font-medium py-2 px-4 rounded-[8px] text-[12px] flex items-center gap-2 hover:opacity-90 transition-all"
                  >
                    <Plus className="w-[14px] h-[14px]" /> Nueva cita
                  </button>
                </div>

                {showAppointmentForm && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-nuvel-surface p-6 rounded-[10px] border border-nuvel-border overflow-hidden"
                  >
                    <div className="space-y-6">
                      <div className="flex items-center justify-between pb-4 border-b border-nuvel-border-soft">
                        <h3 className="text-[13px] font-medium text-nuvel-green-dark">
                          Programar nueva consulta
                        </h3>
                        <button
                          onClick={() => setShowAppointmentForm(false)}
                          className="text-[#a8c5a0] hover:text-[#e05a5a] transition-colors"
                        >
                          <XCircle className="w-[18px] h-[18px]" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] ml-1">
                            Paciente
                          </label>
                          <div className="relative">
                            <select
                              id="new-app-patient"
                              onChange={(e) => {
                                setIsNewPatientSelected(
                                  e.target.value === "NEW_PATIENT",
                                );
                              }}
                              className="w-full p-2 bg-nuvel-bg rounded-[7px] border border-nuvel-border text-[13px] text-nuvel-text appearance-none outline-none focus:border-nuvel-green-light transition-all"
                            >
                              <option value="">
                                Seleccionar del listado...
                              </option>
                              <option
                                value="NEW_PATIENT"
                                className="text-nuvel-green font-medium"
                              >
                                + Registrar Nuevo Paciente
                              </option>
                              {patients.map((p) => (
                                <option key={p.id} value={p.name}>
                                  {p.name}
                                </option>
                              ))}
                            </select>
                            <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-nuvel-muted rotate-90 pointer-events-none" />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] ml-1">
                            Tipo de consulta
                          </label>
                          <div className="relative">
                            <select
                              id="new-app-type"
                              className="w-full p-2 bg-nuvel-bg rounded-[7px] border border-nuvel-border text-[13px] text-nuvel-text appearance-none outline-none focus:border-nuvel-green-light transition-all"
                            >
                              <option value="Seguimiento">
                                Seguimiento regular
                              </option>
                              <option value="Consulta inicial">
                                Primera consulta
                              </option>
                              <option value="Ajuste de plan">
                                Ajuste de plan alimenticio
                              </option>
                              <option value="Prospecto">
                                Valoración informativa
                              </option>
                            </select>
                            <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-nuvel-muted rotate-90 pointer-events-none" />
                          </div>
                        </div>
                      </div>

                      {isNewPatientSelected && (
                        <div className="bg-[#f0f5f0] p-4 rounded-[8px] border border-nuvel-green-light space-y-3">
                          <p className="text-[11px] font-medium text-nuvel-green-dark">
                            Pre-registro rápido
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <input
                              id="quick-app-name"
                              placeholder="Nombre completo del paciente"
                              className="p-2 w-full bg-nuvel-bg rounded-[7px] border border-nuvel-border text-[13px] text-nuvel-text outline-none focus:border-nuvel-green-light transition-all"
                            />
                            <input
                              id="quick-app-phone"
                              placeholder="WhatsApp (Ej: +52...)"
                              className="p-2 w-full bg-nuvel-bg rounded-[7px] border border-nuvel-border text-[13px] text-nuvel-text outline-none focus:border-nuvel-green-light transition-all"
                            />
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] ml-1">
                            Fecha
                          </label>
                          <input
                            id="new-app-date"
                            type="date"
                            className="w-full p-2 bg-nuvel-bg rounded-[7px] border border-nuvel-border text-[13px] text-nuvel-text outline-none focus:border-nuvel-green-light transition-all"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] ml-1">
                            Hora
                          </label>
                          <input
                            id="new-app-time"
                            placeholder="Ej: 10:00 AM"
                            className="w-full p-2 bg-nuvel-bg rounded-[7px] border border-nuvel-border text-[13px] text-nuvel-text outline-none focus:border-nuvel-green-light transition-all"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] ml-1">
                            Estado inicial
                          </label>
                          <div className="relative">
                            <select
                              id="new-app-status"
                              className="w-full p-2 bg-nuvel-bg rounded-[7px] border border-nuvel-border text-[13px] text-nuvel-text appearance-none outline-none focus:border-nuvel-green-light transition-all"
                            >
                              <option value="Confirmada">Confirmada</option>
                              <option value="Pendiente">
                                Pendiente de pago
                              </option>
                              <option value="Tentativa">Tentativa</option>
                            </select>
                            <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-nuvel-muted rotate-90 pointer-events-none" />
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-6 border-t border-nuvel-border-soft">
                        <button
                          onClick={() => setShowAppointmentForm(false)}
                          className="px-4 py-2 text-[12px] font-medium text-nuvel-muted hover:text-[#e05a5a] transition-colors"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={() => {
                            const pValue = (
                              document.getElementById(
                                "new-app-patient",
                              ) as HTMLSelectElement
                            ).value;
                            const time = (
                              document.getElementById(
                                "new-app-time",
                              ) as HTMLInputElement
                            ).value;
                            const date = (
                              document.getElementById(
                                "new-app-date",
                              ) as HTMLInputElement
                            ).value;
                            const type = (
                              document.getElementById(
                                "new-app-type",
                              ) as HTMLSelectElement
                            ).value as any;
                            const status = (
                              document.getElementById(
                                "new-app-status",
                              ) as HTMLSelectElement
                            ).value as any;

                            let patientName = pValue;

                            if (isNewPatientSelected) {
                              const name = (
                                document.getElementById(
                                  "quick-app-name",
                                ) as HTMLInputElement
                              ).value;
                              const phone = (
                                document.getElementById(
                                  "quick-app-phone",
                                ) as HTMLInputElement
                              ).value;
                              if (!name)
                                return addToast("Nombre requerido", "error");

                              const np: Patient = {
                                id: Date.now().toString(),
                                name,
                                phone,
                                email: "",
                                objective: "Consulta inicial",
                                status: "Activo",
                                lastAppointment: "Recién creado",
                                nextAppointment: date,
                                age: 25,
                                weight: "-",
                                height: "-",
                                restrictions: "Ninguna",
                                notes: "Agregado desde agenda.",
                                history: [],
                                progress: [],
                                plans: [],
                              };
                              addPatient(np);
                              patientName = name;
                            }

                            if (patientName && time && date) {
                              addAppointment({
                                id: Date.now().toString(),
                                patientName,
                                time,
                                date,
                                type,
                                status,
                              });
                              setShowAppointmentForm(false);
                              addToast(
                                "Consulta agendada correctamente",
                                "success",
                              );
                            }
                          }}
                          className="bg-nuvel-green text-[#f5f0e8] px-5 py-2 rounded-[8px] text-[12px] font-medium hover:opacity-90 transition-all"
                        >
                          Confirmar cita
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="bg-nuvel-surface rounded-[10px] border border-nuvel-border overflow-hidden min-h-[500px]">
                  <div className="px-5 py-4 border-b border-nuvel-border-soft flex justify-between items-center bg-[#f7f3ec]">
                    <h3 className="text-[11px] font-medium text-nuvel-green-dark">
                      Listado de consultas programadas
                    </h3>
                    <div className="flex gap-2">
                      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-nuvel-surface border border-nuvel-border rounded-[8px] cursor-pointer hover:border-nuvel-green-light transition-colors">
                        <Filter className="w-[14px] h-[14px] text-nuvel-muted" />
                        <span className="text-[11px] font-medium text-nuvel-muted">
                          Todos los estados
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#f7f3ec]">
                        <tr>
                          <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft">
                            Fecha / Hora
                          </th>
                          <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft">
                            Paciente
                          </th>
                          <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft">
                            Tipo de consulta
                          </th>
                          <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft">
                            Estado
                          </th>
                          <th className="px-4 py-3 font-medium text-[10px] text-nuvel-muted tracking-[0.04em] border-b border-nuvel-border-soft text-right">
                            Acciones
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-nuvel-border-soft">
                        {appointments
                          .sort(
                            (a, b) =>
                              new Date(a.date).getTime() -
                              new Date(b.date).getTime(),
                          )
                          .map((app) => (
                            <tr
                              key={app.id}
                              className="hover:bg-nuvel-bg group transition-colors"
                            >
                              <td className="px-4 py-3">
                                <div className="flex flex-col">
                                  <span className="text-[12px] text-nuvel-text leading-none mb-1">
                                    {app.date}
                                  </span>
                                  <span className="text-[10px] font-medium text-nuvel-green leading-none">
                                    {app.time}
                                  </span>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-[28px] h-[28px] rounded-[6px] bg-nuvel-green-bg flex items-center justify-center text-[10px] font-medium text-nuvel-green shrink-0">
                                    {app.patientName
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")}
                                  </div>
                                  <span className="font-medium text-[13px] text-nuvel-text">
                                    {app.patientName}
                                  </span>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span className="text-[12px] text-nuvel-muted leading-none">
                                  {app.type}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={cn(
                                    "text-[10px] px-2 py-0.5 rounded-[10px] inline-block",
                                    app.status === "Confirmada"
                                      ? "bg-[#e8f5e8] text-[#2c6a2c]"
                                      : app.status === "Pendiente"
                                        ? "bg-[#fff0e6] text-[#b35900]"
                                        : "bg-[#e6f0ff] text-[#004080]",
                                  )}
                                >
                                  {app.status}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                  <button
                                    className="p-1.5 hover:bg-nuvel-green-bg rounded-[6px] text-nuvel-muted hover:text-nuvel-green transition-colors"
                                    title="Editar cita"
                                  >
                                    <Edit3 className="w-[14px] h-[14px]" />
                                  </button>
                                  <button
                                    onClick={() => deleteAppointment(app.id)}
                                    className="p-1.5 hover:bg-[#ffe6e6] rounded-[6px] text-[#e05a5a] transition-colors"
                                    title="Cancelar / Eliminar"
                                  >
                                    <Trash2 className="w-[14px] h-[14px]" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                  {appointments.length === 0 && (
                    <div className="py-24 text-center">
                      <Calendar className="w-[32px] h-[32px] text-[#e8e2d8] mx-auto mb-3" />
                      <p className="text-[12px] text-[#7a8a7a]">
                        No hay citas programadas en el sistema
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Plans Section */}
            {appTab === "plans" && (
              <motion.div
                key="plans"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h2 className="text-[18px] font-serif text-nuvel-green-dark leading-none">
                      Generador de planes AI
                    </h2>
                    <p className="text-[11px] text-nuvel-muted mt-1.5">
                      Estructuración inteligente de dietoterapia
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setRawPlan("");
                      setStructuredPlan(null);
                      setObjective("");
                      setRestrictions("");
                    }}
                    className="bg-transparent text-nuvel-green border py-2 px-4 border-nuvel-green rounded-[8px] text-[12px] flex items-center gap-2 hover:bg-nuvel-green hover:text-[#f5f0e8] transition-all"
                  >
                    <Plus className="w-[14px] h-[14px]" /> Nuevo plan
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left Column: Context & Recent Plans */}
                  <div className="lg:col-span-4 space-y-6">
                    {selectedPatient && (
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-nuvel-surface p-5 rounded-[10px] border border-nuvel-green-light shadow-[0_2px_12px_rgba(44,74,44,0.08)]"
                      >
                        <h3 className="text-[12px] font-medium text-nuvel-green-dark mb-4 flex items-center gap-2">
                          <User className="w-[14px] h-[14px]" /> Ficha de
                          paciente
                        </h3>
                        <div className="space-y-4">
                          <div className="p-3 bg-nuvel-bg rounded-[8px] border border-nuvel-border-soft">
                            <p className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] mb-1.5 leading-none">
                              Objetivo terapéutico
                            </p>
                            <p className="text-[13px] font-medium text-nuvel-text leading-tight">
                              {selectedPatient.objective}
                            </p>
                          </div>
                          <div className="p-3 bg-[#fff0e6] rounded-[8px] border border-[#ffd1b3]">
                            <p className="text-[10px] font-medium text-[#b35900] tracking-[0.04em] mb-1.5 leading-none">
                              Restricciones clínicas
                            </p>
                            <p className="text-[13px] font-medium text-[#804000] leading-tight">
                              {selectedPatient.restrictions ||
                                "Sin restricciones registradas"}
                            </p>
                          </div>
                          <div className="grid grid-cols-2 gap-3 pt-2">
                            <div className="p-2.5 bg-nuvel-bg rounded-[8px] border border-nuvel-border-soft text-center">
                              <p className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] mb-1">
                                Peso
                              </p>
                              <p className="text-[15px] font-medium text-nuvel-green">
                                {selectedPatient.weight}
                              </p>
                            </div>
                            <div className="p-2.5 bg-nuvel-bg rounded-[8px] border border-nuvel-border-soft text-center">
                              <p className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] mb-1">
                                Estado
                              </p>
                              <p className="text-[15px] font-medium text-nuvel-text">
                                {selectedPatient.status}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    <div className="bg-nuvel-surface p-5 rounded-[10px] border border-nuvel-border">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[11px] font-medium text-nuvel-green-dark leading-none">
                          Historial reciente
                        </h3>
                        <span className="text-[10px] text-nuvel-muted">
                          Global
                        </span>
                      </div>
                      <div className="space-y-2">
                        {MOCK_PLANS.slice(0, 4).map((plan) => (
                          <div
                            key={plan.id}
                            className="p-3 bg-nuvel-bg rounded-[8px] border border-nuvel-border hover:border-nuvel-green-light transition-all cursor-pointer group"
                          >
                            <div className="flex justify-between items-start mb-1.5">
                              <p className="text-[13px] font-medium text-nuvel-text group-hover:text-nuvel-green transition-colors leading-none">
                                {plan.patientName}
                              </p>
                              <span className="text-[10px] text-nuvel-muted">
                                {plan.date}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span
                                className={cn(
                                  "text-[9px] px-2 py-0.5 rounded-[10px] leading-none",
                                  plan.status === "Enviado"
                                    ? "bg-[#e8f5e8] text-[#2c6a2c]"
                                    : "bg-[#fff0e6] text-[#b35900]",
                                )}
                              >
                                {plan.status}
                              </span>
                              <ChevronRight className="w-3.5 h-3.5 text-nuvel-muted opacity-0 group-hover:opacity-100 transition-all" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Editor */}
                  <div className="lg:col-span-8 space-y-6">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-[20px] font-serif text-[#2c4a2c]">
                        Generador de Planes
                      </h2>
                      <div className="flex bg-[#eee8dc] p-[3px] rounded-[8px]">
                        {(["manual", "ai", "hybrid"] as const).map((mode) => (
                          <button
                            key={mode}
                            onClick={() => {
                              setPlanMode(mode);
                              if (
                                (mode === "manual" || mode === "hybrid") &&
                                !structuredPlan
                              ) {
                                setStructuredPlan({
                                  title: "Plan Nutricional",
                                  patientInfo: {
                                    objective: objective,
                                    restrictions: restrictions,
                                  },
                                  meals: [
                                    {
                                      type: "Desayuno",
                                      time: "08:00 AM",
                                      icon: "sunrise",
                                      items: [],
                                    },
                                    {
                                      type: "Colación AM",
                                      time: "11:00 AM",
                                      icon: "utensils",
                                      items: [],
                                    },
                                    {
                                      type: "Comida",
                                      time: "02:00 PM",
                                      icon: "sun",
                                      items: [],
                                    },
                                    {
                                      type: "Colación PM",
                                      time: "05:00 PM",
                                      icon: "utensils",
                                      items: [],
                                    },
                                    {
                                      type: "Cena",
                                      time: "08:00 PM",
                                      icon: "moon",
                                      items: [],
                                    },
                                  ],
                                  snacks: { items: [] },
                                });
                              }
                            }}
                            className={cn(
                              "px-4 py-1.5 text-[12px] rounded-[6px] transition-all text-center",
                              planMode === mode
                                ? "bg-[#ffffff] text-[#2c4a2c] font-medium border border-[#e8e2d8]"
                                : "text-[#9aaa9a] hover:text-[#2c4a2c] font-medium border border-transparent",
                            )}
                          >
                            {mode === "manual"
                              ? "Manual"
                              : mode === "ai"
                                ? "Con IA"
                                : "Manual + IA"}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-nuvel-surface p-6 rounded-[10px] border border-nuvel-border">
                      <div className="flex items-center justify-between mb-8 pb-4 border-b border-nuvel-border-soft">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-[8px] bg-nuvel-green-bg text-nuvel-green">
                            <Sparkles className="w-[14px] h-[14px]" />
                          </div>
                          <h3 className="text-[13px] font-medium text-nuvel-green-dark leading-none">
                            Dictamen nutricional
                          </h3>
                        </div>
                        <div className="flex gap-2">
                          <button
                            className="p-1.5 hover:bg-nuvel-bg rounded-[6px] border border-nuvel-border text-nuvel-muted transition-colors"
                            title="Limpiar todo"
                          >
                            <Trash2 className="w-[14px] h-[14px]" />
                          </button>
                          <button
                            className="p-1.5 hover:bg-nuvel-bg rounded-[6px] border border-nuvel-border text-nuvel-muted transition-colors"
                            title="Copiar plantilla"
                          >
                            <Copy className="w-[14px] h-[14px]" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-medium tracking-[0.04em] text-nuvel-muted ml-1">
                            Vincular con expediente
                          </label>
                          <div className="relative">
                            <select
                              value={selectedPatient?.id || ""}
                              className="w-full p-2 bg-nuvel-bg border border-nuvel-border rounded-[7px] focus:border-nuvel-green-light transition-all font-medium text-[13px] text-nuvel-text outline-none appearance-none"
                              onChange={(e) => {
                                const p = patients.find(
                                  (p) => p.id === e.target.value,
                                );
                                if (p) {
                                  setObjective(p.objective);
                                  setRestrictions(p.restrictions);
                                  setSelectedPatient(p);
                                }
                              }}
                            >
                              <option value="">
                                -- Seleccionar paciente --
                              </option>
                              {patients.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name}
                                </option>
                              ))}
                            </select>
                            <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-[14px] h-[14px] text-nuvel-muted rotate-90 pointer-events-none" />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-medium tracking-[0.04em] text-nuvel-muted ml-1">
                            Objetivo del plan
                          </label>
                          <input
                            value={objective}
                            onChange={(e) => setObjective(e.target.value)}
                            className="w-full p-2 bg-nuvel-bg border border-nuvel-border rounded-[7px] focus:border-nuvel-green-light transition-all text-[13px] font-medium outline-none"
                            placeholder="Ej: Déficit calórico moderado"
                          />
                        </div>
                      </div>

                      <div className="space-y-5">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-medium tracking-[0.04em] text-nuvel-muted ml-1">
                            Restricciones y preferencias (Prompt AI)
                          </label>
                          <input
                            value={restrictions}
                            onChange={(e) => setRestrictions(e.target.value)}
                            className="w-full p-2 bg-nuvel-bg border border-nuvel-border rounded-[7px] focus:border-nuvel-green-light transition-all text-[13px] font-medium outline-none"
                            placeholder="Ej: Sin lactosa, prefiere cenas ligeras"
                          />
                        </div>
                        {planMode === "ai" && (
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center ml-1">
                              <label className="text-[10px] font-medium tracking-[0.04em] text-nuvel-muted">
                                Esquema dietético base
                              </label>
                              <span className="text-[10px] text-nuvel-green font-medium">
                                Puedes usar notas informales
                              </span>
                            </div>
                            <textarea
                              value={rawPlan}
                              onChange={(e) => setRawPlan(e.target.value)}
                              className="w-full min-h-[220px] p-4 bg-nuvel-bg border border-nuvel-border rounded-[8px] focus:border-nuvel-green-light transition-all resize-none text-[13px] text-nuvel-text leading-relaxed outline-none"
                              placeholder="Ej: Desayuno: 2 huevos, 1 tostada. Almuerzo: Pollo con arroz..."
                            />
                          </div>
                        )}

                        {error && (
                          <div className="flex items-center gap-2 text-[#e05a5a] text-[12px] font-medium bg-[#ffe6e6] p-3 rounded-[8px] border border-[#ffcccc]">
                            <AlertCircle className="w-[14px] h-[14px]" />{" "}
                            {error}
                          </div>
                        )}

                        {planMode === "ai" && (
                          <div className="pt-2">
                            <button
                              onClick={() => handleGenerate()}
                              disabled={
                                isGenerating ||
                                (!isLoggedIn && hasUsedGuestDemo)
                              }
                              className="w-full bg-nuvel-green text-[#f5f0e8] font-medium py-3 rounded-[8px] flex items-center justify-center gap-2 disabled:opacity-50 hover:opacity-90 transition-all text-[13px]"
                            >
                              {isGenerating ? (
                                <>
                                  <Loader2 className="w-[18px] h-[18px] animate-spin" />
                                  Analizando y Estructurando...
                                </>
                              ) : !isLoggedIn && hasUsedGuestDemo ? (
                                <>
                                  <Lock className="w-4 h-4" />
                                  Límite de Prueba Alcanzado
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-4 h-4" />
                                  Estructurar Plan con IA
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Preview Area (Conditional) */}
                    <AnimatePresence>
                      {structuredPlan && (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 20 }}
                          className="bg-nuvel-surface rounded-[10px] shadow-[0_4px_24px_rgba(44,74,44,0.08)] border border-nuvel-border overflow-hidden flex flex-col"
                        >
                          <div className="p-6 border-b border-nuvel-border-soft flex justify-between items-center bg-[#f7f3ec]">
                            <div className="flex items-center gap-3">
                              {brandSettings.logoUrl ? (
                                <img
                                  src={brandSettings.logoUrl}
                                  alt="Logo"
                                  className="w-8 h-8 object-contain rounded"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-[8px] bg-nuvel-green-bg flex items-center justify-center text-nuvel-green font-serif text-xs">
                                  {brandSettings.clinicianName[0]}
                                </div>
                              )}
                              <h3 className="text-[16px] font-serif text-nuvel-green-dark leading-none">
                                Preview del plan
                              </h3>
                            </div>
                            <div className="flex gap-2 print:hidden">
                              <button
                                onClick={() => {
                                  if (!isLoggedIn) {
                                    setView("login");
                                    return;
                                  }
                                  addToast(
                                    "Generando PDF profesional...",
                                    "info",
                                  );
                                  setTimeout(() => {
                                    window.print();
                                    addToast(
                                      "PDF generado correctamente",
                                      "success",
                                    );
                                  }, 500);
                                }}
                                className="p-2 border border-nuvel-border bg-nuvel-bg text-nuvel-muted rounded-[8px] hover:border-nuvel-green-light hover:text-nuvel-green transition-all flex items-center gap-2 group"
                                title="Exportar PDF"
                              >
                                <Printer className="w-[14px] h-[14px]" />
                                <span className="text-[12px] font-medium hidden sm:inline">
                                  PDF
                                </span>
                              </button>
                              <button
                                onClick={saveStructuredPlan}
                                className="p-2 bg-nuvel-green text-[#f5f0e8] rounded-[8px] hover:opacity-90 transition-all flex items-center gap-2 group"
                                title="Guardar en expediente"
                              >
                                <FileCheck className="w-[14px] h-[14px]" />
                                <span className="text-[12px] font-medium hidden sm:inline">
                                  Guardar
                                </span>
                              </button>
                              <button
                                onClick={() =>
                                  isLoggedIn
                                    ? copyToClipboard()
                                    : setView("login")
                                }
                                className="p-2 border border-nuvel-border bg-nuvel-bg text-nuvel-muted rounded-[8px] hover:border-nuvel-green-light hover:text-nuvel-green transition-all flex items-center gap-2 group"
                                title="Copiar texto"
                              >
                                <ClipboardCopy className="w-[14px] h-[14px]" />
                                <span className="text-[12px] font-medium hidden group-hover:inline">
                                  Copiar
                                </span>
                              </button>
                            </div>
                          </div>

                          <div className="p-10 print-card">
                            {/* Branding en el PDF */}
                            <div className="hidden print:flex flex-col items-center text-center border-b border-nuvel-border-soft pb-8 mb-8">
                              {brandSettings.logoUrl ? (
                                <img
                                  src={brandSettings.logoUrl}
                                  className="w-16 h-16 mb-4 object-contain"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <div className="w-16 h-16 rounded-[12px] bg-nuvel-green-bg flex items-center justify-center text-nuvel-green font-serif text-2xl mb-4">
                                  {brandSettings.clinicianName[0]}
                                </div>
                              )}
                              <h2 className="text-[24px] font-serif text-nuvel-green-dark">
                                {brandSettings.clinicianName}
                              </h2>
                              <p className="text-[11px] font-medium text-nuvel-muted mt-1">
                                Plan nutricional personalizado
                              </p>
                              <div className="flex gap-6 mt-4 text-[11px] text-nuvel-muted">
                                <span>Paciente: {selectedPatient?.name}</span>
                                <span>
                                  Fecha: {new Date().toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col gap-1 mb-10">
                              <h4 className="text-[20px] font-serif text-nuvel-green-dark leading-none">
                                {structuredPlan.title}
                              </h4>
                              <div className="flex gap-4 text-[12px] text-nuvel-muted mt-2">
                                <span>
                                  Objetivo:{" "}
                                  {structuredPlan.patientInfo.objective}
                                </span>
                                <span className="text-[#e05a5a]">
                                  Restricciones:{" "}
                                  {structuredPlan.patientInfo.restrictions}
                                </span>
                              </div>
                            </div>

                            <div
                              className={cn(
                                "space-y-4 relative",
                                !isLoggedIn && "select-none",
                              )}
                            >
                              {structuredPlan.meals?.map((meal, i) => (
                                <div
                                  key={i}
                                  className="flex gap-4 group/meal relative bg-white border border-[#e8e2d8] rounded-[10px] p-4"
                                >
                                  <div className="w-8 h-8 rounded-[7px] bg-[#f0f5f0] flex items-center justify-center text-[#3d6b3d] flex-shrink-0 self-start mt-0.5">
                                    {getIcon(meal.icon)}
                                  </div>
                                  <div className="flex-grow">
                                    <div className="flex gap-4 items-center mb-3">
                                      <input
                                        value={meal.type}
                                        onChange={(e) =>
                                          updateMeal(i, {
                                            type: e.target.value,
                                          })
                                        }
                                        className="bg-transparent text-[13px] font-medium text-[#2c4a2c] border-none p-0 focus:ring-0 w-full outline-none"
                                        placeholder="Nombre comida"
                                      />
                                      <input
                                        value={meal.time}
                                        onChange={(e) =>
                                          updateMeal(i, {
                                            time: e.target.value,
                                          })
                                        }
                                        className="bg-[#f7f3ec] px-2 py-1 rounded-[6px] text-[11px] text-[#3d6b3d] border border-transparent outline-none text-right w-24 ml-2"
                                        placeholder="Hora"
                                      />
                                      <button
                                        onClick={() => removeMeal(i)}
                                        className="opacity-0 group-hover/meal:opacity-100 p-1 text-[#e05a5a] hover:bg-[#ffe6e6] rounded-[6px] transition-all ml-1"
                                        title="Eliminar comida"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                    <ul className="space-y-2">
                                      {meal.items?.map((item, j) => (
                                        <li
                                          key={j}
                                          className="flex items-center gap-3 group/item"
                                        >
                                          <div className="w-[5px] h-[5px] rounded-full bg-[#a8c5a0] flex-shrink-0" />
                                          <input
                                            value={item}
                                            onChange={(e) =>
                                              updateItem(i, j, e.target.value)
                                            }
                                            className="bg-transparent text-[12px] text-[#4a5a4a] border-none p-0 focus:ring-0 w-full outline-none"
                                            placeholder="Alimento..."
                                          />
                                          <button
                                            onClick={() => removeItem(i, j)}
                                            className="opacity-0 group-hover/item:opacity-100 p-1 text-[#e05a5a] hover:bg-[#ffe6e6] rounded-[6px] transition-all"
                                            title="Eliminar alimento"
                                          >
                                            <X className="w-3 h-3" />
                                          </button>
                                        </li>
                                      ))}
                                      <li>
                                        <button
                                          onClick={() => addItem(i)}
                                          className="flex items-center gap-2 text-[11px] font-medium text-[#3d6b3d] opacity-50 group-hover/meal:opacity-100 hover:!opacity-100 transition-all mt-2"
                                        >
                                          <Plus className="w-[12px] h-[12px]" />{" "}
                                          Añadir alimento
                                        </button>
                                      </li>
                                    </ul>
                                  </div>
                                </div>
                              ))}

                              {(planMode === "manual" ||
                                planMode === "hybrid") && (
                                <button
                                  onClick={addMeal}
                                  className="w-full border border-dashed border-[#a8c5a0] text-[#3d6b3d] bg-transparent hover:bg-[#f0f5f0] text-[12px] font-medium py-3 rounded-[10px] flex items-center justify-center gap-2 transition-all mt-4"
                                >
                                  <Plus className="w-4 h-4" /> Añadir comida
                                </button>
                              )}

                              {planMode === "hybrid" && (
                                <div className="grid grid-cols-2 gap-3 mt-6">
                                  <button
                                    onClick={() =>
                                      handleHybridAction("improve")
                                    }
                                    disabled={isGenerating}
                                    className="bg-transparent border border-[#a8c5a0] text-[#3d6b3d] font-medium py-2.5 rounded-[7px] text-[12px] flex items-center justify-center gap-2 hover:bg-[#f0f5f0] transition-all disabled:opacity-50"
                                  >
                                    {isGenerating ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <Sparkles className="w-3.5 h-3.5" />
                                    )}
                                    Mejorar con IA
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleHybridAction("complete")
                                    }
                                    disabled={isGenerating}
                                    className="bg-[#3d6b3d] text-[#f5f0e8] font-medium py-2.5 rounded-[7px] text-[12px] flex items-center justify-center gap-2 hover:opacity-90 transition-all disabled:opacity-50"
                                  >
                                    {isGenerating ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <Sparkles className="w-3.5 h-3.5" />
                                    )}
                                    Completar con IA
                                  </button>
                                </div>
                              )}

                              <div className="pt-8 border-t border-nuvel-border-soft flex justify-between items-center opacity-60">
                                <div>
                                  <p className="text-[12px] font-serif text-nuvel-green-dark">
                                    {brandSettings.clinicianName}
                                  </p>
                                  <p className="text-[10px] text-nuvel-muted">
                                    Nutriólogo profesional
                                  </p>
                                </div>
                                <p className="text-[10px] font-medium tracking-[0.04em] text-nuvel-muted">
                                  Generado con Nuvel
                                </p>
                              </div>

                              {!isLoggedIn && (
                                <div className="mt-12 p-8 bg-nuvel-bg rounded-[10px] border border-nuvel-border text-center">
                                  <h5 className="text-[16px] font-medium text-nuvel-green-dark mb-2">
                                    ¡Plan estructurado con éxito!
                                  </h5>
                                  <p className="text-[13px] text-nuvel-muted mb-6">
                                    Esta es tu prueba gratuita. Crea tu cuenta
                                    para generar planes ilimitados.
                                  </p>
                                  <button
                                    onClick={() => setView("login")}
                                    className="bg-nuvel-green text-[#f5f0e8] font-medium py-3 px-8 rounded-[8px] hover:opacity-90 transition-all text-[13px]"
                                  >
                                    Crear mi cuenta
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Settings Section */}
            {appTab === "settings" && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8 pb-20"
              >
                <div className="flex justify-between items-center">
                  <h2 className="text-[24px] font-serif text-nuvel-green-dark tracking-tight leading-none">
                    Configuración
                  </h2>
                  <span className="text-[10px] font-medium text-nuvel-green bg-nuvel-green-bg px-3 py-1.5 rounded-[6px] tracking-[0.04em]">
                    MODO DEMO PREMIUM
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Profile Form */}
                  <div className="space-y-6">
                    <div className="bg-nuvel-surface p-8 rounded-[10px] border border-nuvel-border">
                      <h3 className="text-[14px] font-medium text-nuvel-green-dark mb-6 flex items-center gap-2">
                        <User className="w-[16px] h-[16px] text-nuvel-green" />{" "}
                        Perfil profesional
                      </h3>
                      <div className="space-y-4">
                        <div className="flex items-center gap-6 mb-8 p-4 bg-nuvel-bg rounded-[8px] border border-nuvel-border-soft">
                          <div className="relative group">
                            <div className="w-16 h-16 rounded-[8px] bg-nuvel-green-bg flex items-center justify-center text-nuvel-green font-serif text-[24px] overflow-hidden">
                              {brandSettings.logoUrl ? (
                                <img
                                  src={brandSettings.logoUrl}
                                  alt="Logo"
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                "DN"
                              )}
                            </div>
                            <div className="absolute inset-0 bg-black/40 rounded-[8px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                              <Plus className="w-[18px] h-[18px] text-white" />
                            </div>
                          </div>
                          <div>
                            <h4 className="text-[15px] font-medium text-nuvel-text leading-tight">
                              {brandSettings.clinicianName || "Dr. Nutriólogo"}
                            </h4>
                            <p className="text-[12px] text-nuvel-muted">
                              dr.nutri@email.com
                            </p>
                            <p className="text-[10px] font-medium text-nuvel-green mt-1 tracking-[0.04em]">
                              PLAN PRO ANUAL
                            </p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] ml-1">
                            Nombre para mostrar
                          </label>
                          <input
                            type="text"
                            className="w-full p-2.5 bg-nuvel-bg rounded-[8px] border border-nuvel-border focus:border-nuvel-green-light transition-all text-nuvel-text text-[13px] outline-none"
                            value={brandSettings.clinicianName}
                            onChange={(e) =>
                              setBrandSettings({
                                ...brandSettings,
                                clinicianName: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-nuvel-surface p-8 rounded-[10px] border border-nuvel-border">
                      <h3 className="text-[14px] font-medium text-nuvel-green-dark mb-6 flex items-center gap-2">
                        <Settings className="w-[16px] h-[16px] text-nuvel-green" />{" "}
                        Preferencias de la app
                      </h3>
                      <div className="space-y-3">
                        {[
                          "Notificaciones por email",
                          "Recordatorios de citas",
                          "Modo oscuro automático",
                          "Firma profesional en planes",
                        ].map((pref, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center p-3 hover:bg-nuvel-bg rounded-[8px] transition-all border border-nuvel-border-soft"
                          >
                            <span className="text-[12px] font-medium text-nuvel-text">
                              {pref}
                            </span>
                            <div className="w-10 h-6 bg-nuvel-green rounded-full relative">
                              <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-[0_1px_3px_rgba(44,74,44,0.2)]" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Brand Customization */}
                  <div className="space-y-6">
                    <div className="bg-nuvel-surface p-8 rounded-[10px] border border-nuvel-border relative">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-[14px] font-medium text-nuvel-green-dark flex items-center gap-2">
                          <Sparkles className="w-[16px] h-[16px] text-nuvel-green" />{" "}
                          Personalización de marca
                        </h3>
                        <span className="text-[9px] font-medium text-nuvel-green bg-nuvel-green-bg px-2 py-0.5 rounded-[4px]">
                          NUEVO
                        </span>
                      </div>

                      <div className="space-y-8">
                        <div className="space-y-3">
                          <label className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] ml-1">
                            URL del Logo (.png, .jpg)
                          </label>
                          <input
                            type="text"
                            placeholder="https://ejemplo.com/miloGo.png"
                            className="w-full p-2.5 bg-nuvel-bg rounded-[8px] border border-nuvel-border focus:border-nuvel-green-light transition-all text-nuvel-text text-[13px] outline-none"
                            value={brandSettings.logoUrl || ""}
                            onChange={(e) =>
                              setBrandSettings({
                                ...brandSettings,
                                logoUrl: e.target.value,
                              })
                            }
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-3">
                            <label className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] ml-1">
                              Color principal
                            </label>
                            <div className="flex gap-3 items-center">
                              <input
                                type="color"
                                className="w-10 h-10 rounded-[6px] cursor-pointer border-none p-0 bg-transparent"
                                value={brandSettings.primaryColor}
                                onChange={(e) =>
                                  setBrandSettings({
                                    ...brandSettings,
                                    primaryColor: e.target.value,
                                  })
                                }
                              />
                              <span className="text-[11px] font-mono font-medium text-nuvel-muted">
                                {brandSettings.primaryColor.toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <label className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] ml-1">
                              Color secundario
                            </label>
                            <div className="flex gap-3 items-center">
                              <input
                                type="color"
                                className="w-10 h-10 rounded-[6px] cursor-pointer border-none p-0 bg-transparent"
                                value={brandSettings.secondaryColor}
                                onChange={(e) =>
                                  setBrandSettings({
                                    ...brandSettings,
                                    secondaryColor: e.target.value,
                                  })
                                }
                              />
                              <span className="text-[11px] font-mono font-medium text-nuvel-muted">
                                {brandSettings.secondaryColor.toUpperCase()}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-6 border-t border-nuvel-border-soft">
                          <h4 className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] mb-4">
                            Vista previa de marca
                          </h4>
                          <div className="flex gap-3">
                            <button
                              style={{
                                backgroundColor: brandSettings.primaryColor,
                              }}
                              className="px-6 py-2.5 rounded-[8px] text-white text-[12px] font-medium"
                            >
                              Botón primario
                            </button>
                            <button
                              style={{
                                backgroundColor: "transparent",
                                color: brandSettings.secondaryColor,
                                border: `0.5px solid ${brandSettings.secondaryColor}`,
                              }}
                              className="px-6 py-2.5 rounded-[8px] text-[12px] font-medium"
                            >
                              Botón secundario
                            </button>
                            <div
                              style={{
                                color: brandSettings.primaryColor,
                                backgroundColor:
                                  brandSettings.primaryColor + "15",
                              }}
                              className="px-3 py-1 mt-1 h-fit rounded-[6px] text-[10px] font-medium"
                            >
                              Badge text
                            </div>
                          </div>
                        </div>

                        <div className="p-6 bg-nuvel-bg rounded-[8px] border border-nuvel-border relative overflow-hidden group">
                          <p className="text-[10px] font-medium text-nuvel-muted tracking-[0.04em] mb-4">
                            Preview del tema
                          </p>
                          <div className="space-y-3">
                            <div
                              className="h-10 w-full rounded-[8px] flex items-center justify-center text-white text-[12px] font-medium transition-colors"
                              style={{
                                backgroundColor: brandSettings.primaryColor,
                              }}
                            >
                              Botón principal
                            </div>
                            <div className="flex gap-2">
                              <div
                                className="h-8 flex-grow rounded-[6px] flex items-center justify-center text-[10px] font-medium transition-colors"
                                style={{
                                  backgroundColor:
                                    brandSettings.primaryColor + "15",
                                  color: brandSettings.primaryColor,
                                  border: `1px solid ${brandSettings.primaryColor}30`,
                                }}
                              >
                                Envase ligero
                              </div>
                              <div
                                className="h-8 w-12 rounded-[6px] transition-colors"
                                style={{
                                  backgroundColor: brandSettings.secondaryColor,
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="pt-6">
                          <button
                            onClick={() =>
                              addToast(
                                "Configuración guardada correctamente",
                                "success",
                              )
                            }
                            className="w-full bg-nuvel-green text-[#f5f0e8] font-medium py-3 rounded-[8px] hover:opacity-90 transition-all text-[13px]"
                          >
                            Guardar cambios de marca
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Shared Link Card */}
                    <div className="bg-nuvel-surface p-8 rounded-[10px] border border-nuvel-border-soft shadow-[0_2px_12px_rgba(44,74,44,0.08)] overflow-hidden relative group">
                      <div className="absolute top-0 right-0 p-4">
                        <Share2 className="w-8 h-8 text-nuvel-green opacity-10 group-hover:scale-110 transition-transform" />
                      </div>
                      <h3 className="text-[14px] font-medium text-nuvel-green-dark mb-2">
                        Mi enlace público
                      </h3>
                      <p className="text-[12px] text-nuvel-muted mb-6">
                        Comparte este link en tus redes para captar nuevos
                        pacientes.
                      </p>
                      <div className="flex gap-2">
                        <div className="flex-grow bg-nuvel-bg p-2.5 rounded-[8px] border border-nuvel-border text-[12px] font-medium text-nuvel-green truncate">
                          nuvel.so/dr-
                          {brandSettings.clinicianName
                            .toLowerCase()
                            .replace(/ /g, "-")}
                        </div>
                        <button
                          onClick={() => {
                            copyToClipboard();
                            addToast("Enlace copiado al portapapeles", "info");
                          }}
                          className="bg-nuvel-green text-[#f5f0e8] p-2.5 rounded-[8px] hover:opacity-90 transition-all font-medium"
                        >
                          <ClipboardCopy className="w-[14px] h-[14px]" />
                        </button>
                      </div>
                      <div className="mt-4 pt-4 border-t border-nuvel-border-soft">
                        <button
                          onClick={() => setView("public-landing")}
                          className="text-[12px] font-medium text-nuvel-green hover:underline"
                        >
                          Ver mi página pública
                        </button>
                      </div>
                    </div>

                    <div className="bg-nuvel-bg p-6 rounded-[10px] border border-dashed border-nuvel-border flex flex-col items-center justify-center text-center opacity-80">
                      <CreditCard className="w-[24px] h-[24px] text-nuvel-muted mb-3" />
                      <h4 className="text-[13px] font-medium text-nuvel-text mb-1">
                        Métodos de pago
                      </h4>
                      <p className="text-[11px] text-nuvel-muted">
                        Gestiona tu facturación y suscripción Pro.
                      </p>
                      <button className="mt-4 text-[12px] font-medium text-nuvel-green hover:underline">
                        Configurar Stripe
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            {/* Tasks Detail Modal */}
            {showTasksModal && (
              <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-[#2c4a2c]/20 backdrop-blur-sm">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full max-w-lg bg-nuvel-surface rounded-[12px] shadow-[0_8px_32px_rgba(44,74,44,0.12)] p-8 border border-nuvel-border"
                >
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-[#fff0e6] text-[#b35900] rounded-[8px]">
                        <Clock className="w-[16px] h-[16px]" />
                      </div>
                      <h3 className="text-[18px] font-serif text-nuvel-green-dark">
                        Mis pendientes
                      </h3>
                    </div>
                    <button onClick={() => setShowTasksModal(false)}>
                      <XCircle className="w-[18px] h-[18px] text-nuvel-muted hover:text-[#e05a5a]" />
                    </button>
                  </div>
                  <div className="space-y-4">
                    {tasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center gap-3 p-4 bg-nuvel-bg rounded-[8px] border border-nuvel-border-soft"
                      >
                        <button
                          onClick={() => {
                            addToast(
                              `Tarea "${task.title}" marcada como completada`,
                              "success",
                            );
                          }}
                          className={cn(
                            "w-[20px] h-[20px] rounded-[6px] border flex items-center justify-center transition-all",
                            task.completed
                              ? "bg-nuvel-green border-nuvel-green text-[#f5f0e8]"
                              : "border-nuvel-border hover:border-nuvel-green-light",
                          )}
                        >
                          {task.completed && (
                            <Check className="w-[12px] h-[12px]" />
                          )}
                        </button>
                        <span
                          className={cn(
                            "text-[13px] font-medium",
                            task.completed
                              ? "line-through text-nuvel-muted"
                              : "text-nuvel-text",
                          )}
                        >
                          {task.title}
                        </span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setShowTasksModal(false)}
                    className="w-full mt-8 bg-nuvel-bg text-nuvel-text font-medium py-3 border border-nuvel-border rounded-[8px] hover:bg-[#eee8dc] transition-all text-[13px]"
                  >
                    Entendido
                  </button>
                </motion.div>
              </div>
            )}
            {showRescheduleModal && reschedulingProspect && (
              <RescheduleModal
                prospect={reschedulingProspect}
                onClose={() => setShowRescheduleModal(false)}
                onSave={(msg, mod) => {
                  updateProspect(reschedulingProspect.id, {
                    status: "Reagendación enviada",
                  });
                  addToast("Reagendación enviada por WhatsApp", "success");
                  setShowRescheduleModal(false);
                  setReschedulingProspect(null);
                }}
              />
            )}
            {editingClinicalContext && selectedPatient && (
              <ClinicalContextModal
                patient={selectedPatient}
                onSave={(updated) => {
                  updatePatient(updated);
                  setEditingClinicalContext(false);
                  addToast("Expediente actualizado", "success");
                }}
                onCancel={() => setEditingClinicalContext(false)}
              />
            )}
            {showPlanSuggestions.length > 0 && (
              <div className="fixed inset-0 bg-[#2c4a2c]/20 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-nuvel-surface w-full max-w-md rounded-[12px] p-8 shadow-[0_8px_32px_rgba(44,74,44,0.12)] border border-nuvel-border"
                >
                  <div className="flex items-center gap-3 mb-6 text-nuvel-green">
                    <Sparkles className="w-[16px] h-[16px]" />
                    <h3 className="text-[18px] font-serif text-nuvel-green-dark">
                      Sugerencias clínicas
                    </h3>
                  </div>
                  <div className="space-y-3 mb-8">
                    {showPlanSuggestions.map((s, i) => (
                      <div
                        key={i}
                        className="flex gap-3 text-[13px] font-medium text-nuvel-text p-3 bg-nuvel-green-bg rounded-[8px] border border-[#d6e5d6]"
                      >
                        <div className="w-[5px] h-[5px] rounded-full bg-nuvel-green mt-1.5 shrink-0" />
                        {s}
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowPlanSuggestions([])}
                      className="flex-1 py-2 font-medium text-nuvel-muted border border-nuvel-border hover:bg-nuvel-bg rounded-[8px] transition-all text-[12px]"
                    >
                      Obviar ahora
                    </button>
                    <button
                      onClick={() => setShowPlanSuggestions([])}
                      className="flex-1 bg-nuvel-green text-[#f5f0e8] font-medium py-2 rounded-[8px] text-[12px]"
                    >
                      Entendido
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default function App() {
  const [view, setView] = useState<View>("landing");
  const [appTab, setAppTab] = useState<AppTab>("dashboard");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [hasUsedGuestDemo, setHasUsedGuestDemo] = useState(false);

  // Local Data State (Simulated Backend)
  const [patients, setPatients] = useState<Patient[]>(MOCK_PATIENTS);
  const [appointments, setAppointments] =
    useState<Appointment[]>(MOCK_APPOINTMENTS);
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [activities, setActivities] = useState<ActivityItem[]>(MOCK_ACTIVITY);
  const [prospects, setProspects] = useState<Prospect[]>(MOCK_PROSPECTS);
  const [plansHistory, setPlansHistory] = useState<PlanHistoryItem[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Brand Settings State
  const [brandSettings, setBrandSettings] = useState<BrandSettings>({
    logoUrl: null,
    primaryColor: "#3d6b3d",
    secondaryColor: "#a8c5a0",
    clinicianName: "Nuvel",
  });

  // Shared Editor State
  const [objective, setObjective] = useState("");
  const [restrictions, setRestrictions] = useState("");
  const [rawPlan, setRawPlan] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [structuredPlan, setStructuredPlan] = useState<StructuredPlan | null>(
    null,
  );
  const [planMode, setPlanMode] = useState<"manual" | "ai" | "hybrid">("ai");
  const [showPlanSuggestions, setShowPlanSuggestions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Patient Drawer State
  const [showPatientDrawer, setShowPatientDrawer] = useState(false);
  const [drawerStep, setDrawerStep] = useState<1 | 2 | 3>(1);
  const [newPatientData, setNewPatientData] = useState({
    name: "",
    age: "",
    isApproxAge: false,
    weight: "",
    isApproxWeight: false,
    height: "",
    isApproxHeight: false,
    fatPercentage: "",
    isApproxFat: false,
    objective: "",
    restrictions: [] as string[],
    customRestriction: "",
    allergies: "",
    avoidedFoods: "",
    notes: "",
    email: "",
    phone: "",
    nextAppointmentDate: "",
    sex: "Femenino" as "Femenino" | "Masculino" | "Prefiero no decir",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, boolean>>({});

  // Actions
  const addPatient = (newPatient: Patient) => {
    setPatients([...patients, newPatient]);
    setActivities([
      {
        id: Date.now().toString(),
        type: "patient",
        title: "Nuevo Paciente",
        description: `${newPatient.name} registrado`,
        time: "Ahora mismo",
      },
      ...activities,
    ]);
  };

  const updatePatient = (updatedPatient: Patient) => {
    setPatients(
      patients.map((p) => (p.id === updatedPatient.id ? updatedPatient : p)),
    );
    if (selectedPatient?.id === updatedPatient.id)
      setSelectedPatient(updatedPatient);
  };

  const addAppointment = (newApp: Appointment) => {
    setAppointments([...appointments, newApp]);
    setActivities([
      {
        id: Date.now().toString(),
        type: "appointment",
        title: "Cita Registrada",
        description: `${newApp.patientName} - ${newApp.type}`,
        time: "Ahora mismo",
      },
      ...activities,
    ]);
  };

  const addPlan = (newPlan: PlanHistoryItem) => {
    setPlansHistory([newPlan, ...plansHistory]);
  };

  const updatePlan = (id: string, updates: Partial<PlanHistoryItem>) => {
    setPlansHistory(
      plansHistory.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    );
  };

  const addProspect = (newProspect: Prospect) => {
    setProspects([newProspect, ...prospects]);
    setActivities([
      {
        id: Date.now().toString(),
        type: "patient",
        title: "Nueva Solicitud",
        description: `${newProspect.name} solicitó una cita`,
        time: "Ahora mismo",
      },
      ...activities,
    ]);
  };

  const updateProspect = (id: string, updates: Partial<Prospect>) => {
    setProspects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    );
  };

  const confirmProspect = (prospect: Prospect) => {
    const existingPatient = patients.find((p) => p.email === prospect.email);
    let patientId: string;

    if (existingPatient) {
      patientId = existingPatient.id;
      // Actualizar datos faltantes
      const updatedPatient = {
        ...existingPatient,
        age:
          existingPatient.age && existingPatient.age !== "-"
            ? existingPatient.age
            : prospect.age || "-",
        height:
          existingPatient.height && existingPatient.height !== "-"
            ? existingPatient.height
            : prospect.height || "-",
        weight: existingPatient.weight || prospect.weight || "",
        progress:
          existingPatient.progress.length === 0 && prospect.weight
            ? [
                {
                  date: new Date().toISOString().split("T")[0],
                  weight: parseFloat(prospect.weight),
                },
              ]
            : existingPatient.progress,
      };
      updatePatient(updatedPatient);
    } else {
      const newPatient: Patient = {
        id: Date.now().toString(),
        name: prospect.name,
        email: prospect.email,
        phone: prospect.phone,
        objective: prospect.objective,
        status: "Activo",
        lastAppointment: "Recién confirmado",
        nextAppointment: prospect.suggestedDate,
        restrictions: "Ninguna",
        notes: `Prospecto convertido: ${prospect.message}`,
        age: prospect.age || "-",
        weight: prospect.weight,
        height: prospect.height || "-",
        progress: prospect.weight
          ? [
              {
                date: new Date().toISOString().split("T")[0],
                weight: parseFloat(prospect.weight),
              },
            ]
          : [],
        history: [],
        plans: [],
      };
      addPatient(newPatient);
      patientId = newPatient.id;
    }

    const newApp: Appointment = {
      id: (Date.now() + 1).toString(),
      patientName: prospect.name,
      time: prospect.suggestedTime,
      date: prospect.suggestedDate,
      type: "Consulta inicial",
      status: "Confirmada",
    };
    addAppointment(newApp);
    updateProspect(prospect.id, { status: "Confirmado" });
    addToast(`¡Solicitud confirmada para ${prospect.name}!`, "success");
  };

  const updateAppointment = (id: string, updates: Partial<Appointment>) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    );
  };

  const deleteAppointment = (id: string) => {
    setAppointments((prev) => prev.filter((a) => a.id !== id));
    addToast("Cita eliminada correctamente", "info");
  };

  const addToast = (
    message: string,
    type: "success" | "error" | "info" = "info",
  ) => {
    const id = Date.now().toString();
    setToasts([...toasts, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handleGenerate = async (isDemo = false) => {
    if (!rawPlan.trim()) {
      setError("Ingresa un plan primero");
      return;
    }

    if (!selectedPatient) {
      setError("Selecciona un paciente para contexto clínico");
      return;
    }

    const suggestions = validatePlanContext();
    if (suggestions.length > 0 && showPlanSuggestions.length === 0) {
      setShowPlanSuggestions(suggestions);
      addToast("Revisa las sugerencias para mejorar el plan", "info");
    }

    if (!isLoggedIn && hasUsedGuestDemo) {
      setError(
        "Ya usaste tu prueba gratuita. Crea tu cuenta para generar otro plan.",
      );
      return;
    }

    setIsGenerating(true);
    setError(null);

    const fallbackParser = (): StructuredPlan => {
      const sections: { [key: string]: string[] } = {
        DESAYUNO: [],
        COMIDA: [],
        CENA: [],
        SNACKS: [],
      };
      rawPlan.split("\n").forEach((line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        const lower = trimmed.toLowerCase();
        if (lower.includes("desayuno")) return;
        if (lower.includes("comida") || lower.includes("almuerzo")) return;
        if (lower.includes("cena")) return;
        if (
          lower.includes("snack") ||
          lower.includes("colacion") ||
          lower.includes("merienda")
        )
          return;
        sections["SNACKS"].push(trimmed.replace(/^[:\-*•\s]*/, ""));
      });
      return {
        title: "Plan Nutricional (Estructura Básica)",
        patientInfo: {
          objective:
            objective || selectedPatient.objective || "Mejora de salud",
          restrictions:
            restrictions || selectedPatient.restrictions || "Ninguna detectada",
          allergies: selectedPatient.allergies,
          avoidedFoods: selectedPatient.avoidedFoods,
        },
        meals: [
          {
            type: "Comidas sugeridas",
            time: "Durante el día",
            icon: "utensils",
            items: sections["SNACKS"],
          },
        ],
        snacks: { items: [] },
      };
    };

    const prompt = `
      PACIENTE: ${selectedPatient.name}
      EDAD: ${selectedPatient.age}
      PESO: ${selectedPatient.weight}
      OBJETIVO: ${selectedPatient.objective}
      ALERGIAS: ${selectedPatient.allergies || "Ninguna"}
      RESTRICCIONES: ${selectedPatient.restrictions || "Ninguna"}
      ALIMENTOS A EVITAR: ${selectedPatient.avoidedFoods || "Ninguno"}
      PREFERENCIAS: ${selectedPatient.preferences || "Ninguna"}

      PLAN DESORDENADO O INSTRUCCIONES:
      ${rawPlan}

      ${SYSTEM_INSTRUCTION}
    `;

    try {
      const response = await genAI.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt,
      });

      const text = response.text || "";

      const cleanJson = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
      const parsed = JSON.parse(cleanJson);

      // Map icons correctly
      if (parsed.meals) {
        parsed.meals = parsed.meals.map((m: any) => ({
          ...m,
          icon: m.icon || "utensils",
        }));
      }

      setStructuredPlan(parsed);
      if (!isLoggedIn) setHasUsedGuestDemo(true);
      addToast("Plan estructurado correctamente con IA", "success");
    } catch (e) {
      console.error("Gemini Error:", e);
      addToast("Error con la IA. Usando estructurador local...", "info");
      const parsed = fallbackParser();
      setStructuredPlan(parsed);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleHybridAction = async (action: "improve" | "complete") => {
    if (!structuredPlan) return;
    setIsGenerating(true);
    let promptInstruction = "";
    if (action === "improve") {
      promptInstruction =
        "Toma este plan nutricional manual y mejóralo: agrega porciones específicas, sugiere alternativas para cada alimento, y optimiza los horarios si es necesario. Mantén el formato JSON del input estrictamente.";
    } else {
      promptInstruction =
        "Toma este plan nutricional parcial y rellena las comidas que están vacías o incompletas sugiriendo opciones saludables. Mantén el formato JSON estrictamente.";
    }

    const prompt = `
      ${promptInstruction}
      
      PACIENTE: ${selectedPatient?.name || "Manual"}
      OBJETIVO: ${structuredPlan.patientInfo.objective}
      RESTRICCIONES: ${structuredPlan.patientInfo.restrictions}
      
      PLAN ACTUAL (JSON):
      ${JSON.stringify(structuredPlan, null, 2)}
      
      Responde SOLO con el JSON actualizado siguiendo exactamente la misma estructura.
    `;

    try {
      const response = await genAI.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt,
      });
      const text = response.text || "";
      const cleanJson = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
      const parsed = JSON.parse(cleanJson);
      if (parsed.meals) {
        parsed.meals = parsed.meals.map((m: any) => ({
          ...m,
          icon: m.icon || "utensils",
        }));
      }
      setStructuredPlan(parsed);
      addToast(
        action === "improve"
          ? "Plan mejorado con IA"
          : "Plan completado con IA",
        "success",
      );
    } catch (e) {
      console.error(e);
      addToast("Error al procesar con IA", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const validatePlanContext = () => {
    const suggestions = [];
    const lowerRaw = rawPlan.toLowerCase();

    if (rawPlan.length < 50)
      suggestions.push("El plan parece muy breve. Considera dar más detalle.");
    if (!lowerRaw.includes("verdura") && !lowerRaw.includes("vegetal"))
      suggestions.push("No detectamos verduras en el plan.");
    if (!lowerRaw.includes("fruta"))
      suggestions.push("No detectamos frutas en el plan.");
    if (!lowerRaw.includes("snack") && !lowerRaw.includes("colación"))
      suggestions.push("No detectamos colaciones o snacks entre comidas.");

    return suggestions;
  };

  const copyToClipboard = () => {
    if (!structuredPlan) return;
    const text = `
${structuredPlan.title}
Objetivo: ${structuredPlan.patientInfo.objective}
Restricciones: ${structuredPlan.patientInfo.restrictions}

${structuredPlan.meals.map((m) => `${m.type} (${m.time}):\n- ${m.items.join("\n- ")}`).join("\n\n")}

Snacks:\n- ${structuredPlan.snacks.items.join("\n- ")}
    `.trim();
    navigator.clipboard.writeText(text);
    addToast("Plan copiado al portapapeles", "success");
  };

  const getIcon = (name: string) => {
    switch (name) {
      case "sunrise":
        return <Sunrise className="w-5 h-5" />;
      case "sun":
        return <Sun className="w-5 h-5" />;
      case "moon":
        return <Moon className="w-5 h-5" />;
      case "utensils":
        return <Utensils className="w-5 h-5" />;
      default:
        return <Activity className="w-5 h-5" />;
    }
  };

  return (
    <div className="font-sans text-on-surface">
      <AnimatePresence mode="wait">
        {view === "landing" && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LandingView setView={setView} isLoggedIn={isLoggedIn} />
          </motion.div>
        )}
        {view === "login" && (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LoginView setView={setView} setIsLoggedIn={setIsLoggedIn} />
          </motion.div>
        )}
        {view === "public-landing" && (
          <motion.div
            key="public-landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <PublicLandingView
              brandSettings={brandSettings}
              setView={setView}
              addProspect={addProspect}
              addToast={addToast}
            />
          </motion.div>
        )}
        {view === "app" && (
          <motion.div
            key="app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <AppView
              setView={setView}
              appTab={appTab}
              setAppTab={setAppTab}
              setIsLoggedIn={setIsLoggedIn}
              objective={objective}
              setObjective={setObjective}
              restrictions={restrictions}
              setRestrictions={setRestrictions}
              rawPlan={rawPlan}
              setRawPlan={setRawPlan}
              handleGenerate={handleGenerate}
              isGenerating={isGenerating}
              structuredPlan={structuredPlan}
              setStructuredPlan={setStructuredPlan}
              copyToClipboard={copyToClipboard}
              getIcon={getIcon}
              error={error}
              isLoggedIn={isLoggedIn}
              hasUsedGuestDemo={hasUsedGuestDemo}
              selectedPatient={selectedPatient}
              setSelectedPatient={setSelectedPatient}
              patients={patients}
              appointments={appointments}
              tasks={tasks}
              addPatient={addPatient}
              updatePatient={updatePatient}
              addAppointment={addAppointment}
              brandSettings={brandSettings}
              setBrandSettings={setBrandSettings}
              activities={activities}
              plansHistory={plansHistory}
              addPlan={addPlan}
              updatePlan={updatePlan}
              addToast={addToast}
              prospects={prospects}
              addProspect={addProspect}
              updateProspect={updateProspect}
              confirmProspect={confirmProspect}
              updateAppointment={updateAppointment}
              deleteAppointment={deleteAppointment}
              showPlanSuggestions={showPlanSuggestions}
              setShowPlanSuggestions={setShowPlanSuggestions}
              planMode={planMode}
              setPlanMode={setPlanMode}
              handleHybridAction={handleHybridAction}
              showPatientDrawer={showPatientDrawer}
              setShowPatientDrawer={setShowPatientDrawer}
              drawerStep={drawerStep}
              setDrawerStep={setDrawerStep}
              newPatientData={newPatientData}
              setNewPatientData={setNewPatientData}
              fieldErrors={fieldErrors}
              setFieldErrors={setFieldErrors}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notifications */}
      <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.9 }}
              className={cn(
                "min-w-[300px] p-4 rounded-2xl shadow-xl border flex items-center gap-3 pointer-events-auto",
                toast.type === "success"
                  ? "bg-green-50 border-green-100 text-green-800"
                  : toast.type === "error"
                    ? "bg-red-50 border-red-100 text-red-800"
                    : "bg-blue-50 border-blue-100 text-blue-800",
              )}
            >
              {toast.type === "success" && (
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              )}
              {toast.type === "error" && (
                <XCircle className="w-5 h-5 text-red-500" />
              )}
              {toast.type === "info" && (
                <Info className="w-5 h-5 text-blue-500" />
              )}
              <span className="text-sm font-bold">{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
