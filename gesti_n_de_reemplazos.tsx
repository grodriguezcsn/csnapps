import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  Clock, 
  Search, 
  UserCheck, 
  Users, 
  BookOpen, 
  Coffee,
  AlertCircle,
  FileText,
  Upload
} from 'lucide-react';

// Datos de prueba para demostrar la funcionalidad.
// Una vez que subas el PDF, reemplazaremos esto con los datos reales.
const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const BLOCKS = ['Bloque 1', 'Bloque 2', 'Bloque 3', 'Bloque 4', 'Bloque 5', 'Bloque 6', 'Bloque 7', 'Bloque 8'];

const MOCK_DATA = [
  {
    id: 1,
    name: "María Fernández",
    department: "Lenguaje",
    schedule: {
      Lunes: {
        "Bloque 1": { type: "clase", detail: "4° Medio A" },
        "Bloque 2": { type: "colaboracion", detail: "Colaboración Depto. Lenguaje" },
        "Bloque 3": { type: "atencion_apoderados", detail: "Atención Apoderados 4°A" },
        "Bloque 4": { type: "clase", detail: "3° Medio B" },
      },
      Martes: {
        "Bloque 1": { type: "libre", detail: "Sin asignación" },
        "Bloque 2": { type: "clase", detail: "4° Medio A" },
      }
    }
  },
  {
    id: 2,
    name: "Carlos Soto",
    department: "Matemática",
    schedule: {
      Lunes: {
        "Bloque 1": { type: "colaboracion", detail: "Colaboración Académica" },
        "Bloque 2": { type: "clase", detail: "1° Medio C" },
        "Bloque 3": { type: "clase", detail: "2° Medio A" },
        "Bloque 4": { type: "atencion_estudiantes", detail: "Reforzamiento" },
      }
    }
  },
  {
    id: 3,
    name: "Ana Silva",
    department: "Ciencias",
    schedule: {
      Lunes: {
        "Bloque 1": { type: "miscelaneo", detail: "Revisión de Laboratorio" },
        "Bloque 2": { type: "libre", detail: "Libre" },
        "Bloque 3": { type: "clase", detail: "8° Básico" },
        "Bloque 4": { type: "colaboracion", detail: "Reunión de Ciclo" },
      }
    }
  },
  {
    id: 4,
    name: "Jorge Tapia",
    department: "Historia",
    schedule: {
      Lunes: {
        "Bloque 1": { type: "clase", detail: "3° Medio C" },
        "Bloque 2": { type: "clase", detail: "3° Medio C" },
        "Bloque 3": { type: "libre", detail: "Sin asignación" },
        "Bloque 4": { type: "libre", detail: "Sin asignación" },
      }
    }
  }
];

// Mapeo de prioridades y colores
const PRIORITY_MAP = {
  colaboracion: { level: 1, label: "Colaboración", color: "bg-green-100 text-green-800 border-green-200", Icon: Users },
  atencion_estudiantes: { level: 2, label: "Atención Estudiantes", color: "bg-yellow-100 text-yellow-800 border-yellow-200", Icon: BookOpen },
  atencion_apoderados: { level: 2, label: "Atención Apoderados", color: "bg-yellow-100 text-yellow-800 border-yellow-200", Icon: Users },
  miscelaneo: { level: 2, label: "Misceláneo / Otros", color: "bg-orange-100 text-orange-800 border-orange-200", Icon: FileText },
  libre: { level: 3, label: "Horario Libre", color: "bg-gray-100 text-gray-800 border-gray-200", Icon: Coffee },
};

export default function App() {
  const [selectedDay, setSelectedDay] = useState(DAYS[0]);
  const [selectedBlock, setSelectedBlock] = useState(BLOCKS[0]);
  const [searchQuery, setSearchQuery] = useState("");

  // Lógica para filtrar y ordenar profesores disponibles
  const availableTeachers = useMemo(() => {
    // 1. Filtrar por búsqueda de texto
    let filtered = MOCK_DATA.filter(teacher => {
      if (!searchQuery) return true;
      const searchLower = searchQuery.toLowerCase();
      return teacher.name.toLowerCase().includes(searchLower) || 
             teacher.department.toLowerCase().includes(searchLower);
    });

    // 2. Mapear estado actual y prioridades
    let processed = filtered.map(teacher => {
      // Corrección: Si no tiene datos de ese día explícitamente (ej. miércoles), asumimos día libre.
      const daySchedule = teacher.schedule[selectedDay] || {};
      const status = daySchedule[selectedBlock] || { type: 'libre', detail: 'Sin asignación' };
      
      return {
        ...teacher,
        currentStatus: status,
        priorityInfo: PRIORITY_MAP[status.type] || PRIORITY_MAP['libre']
      };
    });

    // 3. Dejar solo a los que NO están en clase
    let available = processed.filter(teacher => teacher.currentStatus.type !== 'clase');

    // 4. Ordenar por prioridad (1 es la más alta)
    return available.sort((a, b) => a.priorityInfo.level - b.priorityInfo.level);
  }, [selectedDay, selectedBlock, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Navbar */}
      <nav className="bg-indigo-700 text-white shadow-md px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <UserCheck size={28} className="text-indigo-200" />
          <h1 className="text-xl font-bold tracking-tight">Coordinación Académica - Reemplazos</h1>
        </div>
        <div className="hidden md:flex space-x-4 text-sm font-medium">
          <button className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-md transition flex items-center">
            <Upload size={16} className="mr-2"/>
            Actualizar Horarios
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Panel de Filtros */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4 text-slate-800 flex items-center">
            <Search className="mr-2 text-slate-400" size={20} />
            Buscar Disponibilidad
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Filtro Día */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-600 flex items-center">
                <Calendar size={16} className="mr-1" /> Día de la semana
              </label>
              <select 
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
              >
                {DAYS.map(day => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </div>

            {/* Filtro Bloque */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-600 flex items-center">
                <Clock size={16} className="mr-1" /> Bloque Horario
              </label>
              <select 
                value={selectedBlock}
                onChange={(e) => setSelectedBlock(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
              >
                {BLOCKS.map(block => (
                  <option key={block} value={block}>{block}</option>
                ))}
              </select>
            </div>

            {/* Búsqueda por Nombre */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-600 flex items-center">
                <Users size={16} className="mr-1" /> Profesor o Depto.
              </label>
              <input 
                type="text"
                placeholder="Ej. Juan Pérez o Matemáticas"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
              />
            </div>
          </div>
        </div>

        {/* Panel de Resultados */}
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Docentes Disponibles</h2>
            <p className="text-slate-500 mt-1">
              Mostrando disponibilidad para <span className="font-semibold text-indigo-600">{selectedDay}, {selectedBlock}</span>
            </p>
          </div>
          <div className="hidden sm:flex items-center space-x-2 text-sm">
            <span className="flex items-center text-slate-500"><AlertCircle size={14} className="mr-1"/> Prioridad Alta:</span>
            <span className="px-2 py-1 rounded bg-green-100 text-green-800 font-medium text-xs">Colaboración</span>
          </div>
        </div>

        {availableTeachers.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
            <AlertCircle size={48} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-700">No hay docentes disponibles</h3>
            <p className="text-slate-500">Todos los profesores tienen clases asignadas en este bloque.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {availableTeachers.map((teacher, index) => (
              <div 
                key={teacher.id} 
                className={`bg-white rounded-xl shadow-sm border p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center transition hover:shadow-md ${
                  teacher.priorityInfo.level === 1 ? 'border-l-4 border-l-green-500' : 
                  teacher.priorityInfo.level === 2 ? 'border-l-4 border-l-yellow-400' : 'border-l-4 border-l-slate-300'
                }`}
              >
                <div className="mb-4 sm:mb-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="text-lg font-bold text-slate-800">{teacher.name}</h3>
                    <span className="text-xs font-medium px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full">
                      {teacher.department}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-slate-600 text-sm mt-2">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border ${teacher.priorityInfo.color}`}>
                      <teacher.priorityInfo.Icon size={16} className="mr-1" />
                      {teacher.priorityInfo.label}
                    </span>
                    <span className="mx-2 text-slate-300">•</span>
                    <span className="italic">{teacher.currentStatus.detail}</span>
                  </div>
                </div>

                <button className="w-full sm:w-auto bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 px-4 py-2 rounded-lg text-sm font-semibold transition focus:ring-2 focus:ring-indigo-500 outline-none">
                  Asignar Reemplazo
                </button>
              </div>
            ))}
          </div>
        )}
        
        {/* Leyenda y Ayuda */}
        <div className="mt-12 bg-indigo-50 rounded-xl p-6 border border-indigo-100">
          <h4 className="font-semibold text-indigo-900 mb-3 flex items-center">
            <BookOpen size={18} className="mr-2" /> ¿Cómo funciona el sistema de prioridades?
          </h4>
          <ul className="space-y-2 text-sm text-indigo-800">
            <li className="flex items-center">
              <span className="w-4 h-4 rounded-full bg-green-500 mr-3 shrink-0"></span>
              <strong>Prioridad 1 (Colaboración):</strong> Son los primeros en mostrarse. Son horas destinadas a planificación o trabajo conjunto que pueden ser interrumpidas para cubrir una emergencia.
            </li>
            <li className="flex items-center">
              <span className="w-4 h-4 rounded-full bg-yellow-400 mr-3 shrink-0"></span>
              <strong>Prioridad 2 (Atención / Otros):</strong> Horas de atención de apoderados, reforzamiento u otros misceláneos. Se pueden usar para reemplazos si no hay docentes en colaboración.
            </li>
            <li className="flex items-center">
              <span className="w-4 h-4 rounded-full bg-slate-300 mr-3 shrink-0"></span>
              <strong>Prioridad 3 (Libre):</strong> Horas donde el docente no tiene actividad asignada en el colegio.
            </li>
          </ul>
        </div>

      </main>
    </div>
  );
}