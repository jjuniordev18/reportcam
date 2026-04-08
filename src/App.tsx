/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Camera, 
  Image as ImageIcon, 
  FileText, 
  Trash2, 
  Download, 
  Share2, 
  Sun, 
  Moon, 
  Plus, 
  X,
  Calendar,
  User,
  Type,
  Crop,
  RotateCw,
  Check,
  ChevronLeft,
  Palette,
  ChevronDown,
  Sparkles,
  Briefcase,
  Trees,
  Sunset,
  Grid,
  List,
  WifiOff,
  Save,
  FolderOpen,
  Clock,
  GripVertical,
  Eye,
  Globe,
  Play,
  QrCode,
  Hash,
  StickyNote,
  Languages,
  Minimize2,
  Maximize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import Cropper, { Area } from 'react-easy-crop';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type ThemeMode = 'light' | 'dark';

interface ThemePreset {
  id: string;
  name: string;
  icon: React.ReactNode;
  mode: ThemeMode;
  accentColor: string;
  bgColor: string;
}

const themes: ThemePreset[] = [
  { id: 'natureza', name: 'Natureza', icon: <Trees size={18} />, mode: 'light', accentColor: '#15803d', bgColor: '#dcfce7' },
  { id: 'por-do-sol', name: 'Pôr do Sol', icon: <Sunset size={18} />, mode: 'light', accentColor: '#ea580c', bgColor: '#ffedd5' },
  { id: 'profissional', name: 'Profissional', icon: <Briefcase size={18} />, mode: 'dark', accentColor: '#8b5cf6', bgColor: '#1e1b4b' },
  { id: 'criativo', name: 'Criativo', icon: <Sparkles size={18} />, mode: 'light', accentColor: '#ec4899', bgColor: '#fce7f3' },
  { id: 'claro', name: 'Claro', icon: <Sun size={18} />, mode: 'light', accentColor: '#0ea5e9', bgColor: '#f0f9ff' },
  { id: 'escuro', name: 'Escuro', icon: <Moon size={18} />, mode: 'dark', accentColor: '#38bdf8', bgColor: '#0c4a6e' },
];

interface Photo {
  id: string;
  url: string;
  timestamp: string;
  caption?: string;
}

interface ReportData {
  title: string;
  authors: string;
  description: string;
  type: string;
}

interface SavedReport {
  id: string;
  report: ReportData;
  photos: Photo[];
  themeId: string;
  createdAt: string;
  updatedAt: string;
}

interface ReportHistory {
  id: string;
  title: string;
  type: string;
  createdAt: string;
  pdfPath?: string;
}

const translations = {
  pt: {
    title: 'Título do Relatório',
    authors: 'Autores',
    description: 'Descrição',
    type: 'Tipo',
    addPhotos: 'Adicionar Fotos',
    camera: 'Câmera',
    gallery: 'Galeria',
    generatePDF: 'Gerar Relatório PDF',
    noPhotos: 'Nenhuma foto adicionada ainda.',
    useCamera: 'Use a câmera ou selecione da galeria.',
    caption: 'Legenda...',
    clear: 'Limpar',
    save: 'Salvar',
    load: 'Carregar',
    history: 'Histórico',
    themes: 'Escolher Tema',
    settings: 'Configurações',
    reportCode: 'Código do Relatório',
    reportCodePlaceholder: 'Código sequencial (ex: REL-001)',
    footerNotes: 'Notas de Rodapé',
    footerNotesPlaceholder: 'Observações fixas que aparecem em todas as páginas...',
    summaryMode: 'Modo Resumido',
    slideShow: 'Apresentação',
    pageNumber: 'Página',
    of: 'de',
    offline: 'Offline',
    language: 'Idioma',
  },
  en: {
    title: 'Report Title',
    authors: 'Authors',
    description: 'Description',
    type: 'Type',
    addPhotos: 'Add Photos',
    camera: 'Camera',
    gallery: 'Gallery',
    generatePDF: 'Generate PDF Report',
    noPhotos: 'No photos added yet.',
    useCamera: 'Use the camera or select from gallery.',
    caption: 'Caption...',
    clear: 'Clear',
    save: 'Save',
    load: 'Load',
    history: 'History',
    themes: 'Choose Theme',
    settings: 'Settings',
    reportCode: 'Report Code',
    reportCodePlaceholder: 'Sequential code (e.g., REL-001)',
    footerNotes: 'Footer Notes',
    footerNotesPlaceholder: 'Fixed notes that appear on every page...',
    summaryMode: 'Summary Mode',
    slideShow: 'Slide Show',
    pageNumber: 'Page',
    of: 'of',
    offline: 'Offline',
    language: 'Language',
  },
  es: {
    title: 'Título del Informe',
    authors: 'Autores',
    description: 'Descripción',
    type: 'Tipo',
    addPhotos: 'Agregar Fotos',
    camera: 'Cámara',
    gallery: 'Galería',
    generatePDF: 'Generar Informe PDF',
    noPhotos: 'No hay fotos agregadas.',
    useCamera: 'Use la cámara o seleccione de la galería.',
    caption: 'Subtítulo...',
    clear: 'Limpiar',
    save: 'Guardar',
    load: 'Cargar',
    history: 'Historial',
    themes: 'Elegir Tema',
    settings: 'Configuración',
    reportCode: 'Código del Informe',
    reportCodePlaceholder: 'Código secuencial (ej: INF-001)',
    footerNotes: 'Notas de Pie',
    footerNotesPlaceholder: 'Notas fijas que aparecen en todas las páginas...',
    summaryMode: 'Modo Resumido',
    slideShow: 'Presentación',
    pageNumber: 'Página',
    of: 'de',
    offline: 'Sin conexión',
    language: 'Idioma',
  }
};

// Helper to get cropped image
const getCroppedImg = async (
  imageSrc: string,
  pixelCrop: Area,
  rotation: number = 0
): Promise<string> => {
  const image = new Image();
  image.src = imageSrc;
  await new Promise((resolve) => (image.onload = resolve));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) return '';

  const rotRad = (rotation * Math.PI) / 180;
  const { width: bWidth, height: bHeight } = {
    width: Math.abs(Math.cos(rotRad) * image.width) + Math.abs(Math.sin(rotRad) * image.height),
    height: Math.abs(Math.sin(rotRad) * image.width) + Math.abs(Math.cos(rotRad) * image.height),
  };

  canvas.width = bWidth;
  canvas.height = bHeight;

  ctx.translate(bWidth / 2, bHeight / 2);
  ctx.rotate(rotRad);
  ctx.translate(-image.width / 2, -image.height / 2);
  ctx.drawImage(image, 0, 0);

  const data = ctx.getImageData(
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height
  );

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  ctx.putImageData(data, 0, 0);

  return canvas.toDataURL('image/jpeg');
};

// Helper to get rounded image for PDF
const getRoundedCanvasImage = async (url: string): Promise<string> => {
  const img = new Image();
  img.src = url;
  await new Promise((resolve) => (img.onload = resolve));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return url;

  // Set canvas size to image size
  canvas.width = img.width;
  canvas.height = img.height;

  const radius = Math.min(img.width, img.height) * 0.05; // 5% radius

  // Create rounded clipping path
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(img.width - radius, 0);
  ctx.quadraticCurveTo(img.width, 0, img.width, radius);
  ctx.lineTo(img.width, img.height - radius);
  ctx.quadraticCurveTo(img.width, img.height, img.width - radius, img.height);
  ctx.lineTo(radius, img.height);
  ctx.quadraticCurveTo(0, img.height, 0, img.height - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
  ctx.clip();

  // Draw image
  ctx.drawImage(img, 0, 0);
  
  // Add a light border
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = Math.max(2, img.width * 0.005);
  ctx.stroke();

  return canvas.toDataURL('image/jpeg', 0.9);
};

export default function App() {
  const [currentThemeId, setCurrentThemeId] = useState('claro');
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const currentTheme = themes.find(t => t.id === currentThemeId) || themes[0];
  const theme = currentTheme.mode;
  const accentColor = currentTheme.accentColor;
  const bgColor = currentTheme.bgColor;

const [report, setReport] = useState<ReportData>({
    title: '',
    authors: '',
    description: '',
    type: 'Geral',
  });
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Photo Editing State
  const [editingPhoto, setEditingPhoto] = useState<Photo | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  // Gallery & View Mode
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showGallery, setShowGallery] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  // Save/Load State
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
  const [reportHistory, setReportHistory] = useState<ReportHistory[]>([]);
  const [showSaveMenu, setShowSaveMenu] = useState(false);
  const [showLoadMenu, setShowLoadMenu] = useState(false);
  const [showHistoryMenu, setShowHistoryMenu] = useState(false);

  // Offline indicator
  const [isOnline, setIsOnline] = useState(true);

  // New features
  const [language, setLanguage] = useState<'pt' | 'en' | 'es'>('pt');
  const [reportCode, setReportCode] = useState('');
  const [footerNotes, setFooterNotes] = useState('');
  const [isSummaryMode, setIsSummaryMode] = useState(false);
  const [showSlideShow, setShowSlideShow] = useState(false);
  const [slideShowIndex, setSlideShowIndex] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<ReactQuill>(null);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    window.addEventListener('online', () => setIsOnline(true));
    window.addEventListener('offline', () => setIsOnline(false));
    
    // Load saved data
    loadSavedData();
    
    return () => {
      window.removeEventListener('online', () => setIsOnline(true));
      window.removeEventListener('offline', () => setIsOnline(false));
    };
  }, []);

  const loadSavedData = () => {
    try {
      const saved = localStorage.getItem('savedReports');
      const history = localStorage.getItem('reportHistory');
      if (saved) setSavedReports(JSON.parse(saved));
      if (history) setReportHistory(JSON.parse(history));
    } catch (e) {
      console.error('Error loading saved data:', e);
    }
  };

  const saveReport = () => {
    if (!report.title) {
      alert('Adicione um título ao relatório para salvar.');
      return;
    }
    const newReport: SavedReport = {
      id: Date.now().toString(),
      report: { ...report },
      photos: [...photos],
      themeId: currentThemeId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [newReport, ...savedReports];
    setSavedReports(updated);
    localStorage.setItem('savedReports', JSON.stringify(updated));
    setShowSaveMenu(false);
    alert('Relatório salvo com sucesso!');
  };

  const loadReport = (saved: SavedReport) => {
    setReport(saved.report);
    setPhotos(saved.photos);
    setCurrentThemeId(saved.themeId);
    setShowLoadMenu(false);
  };

  const deleteSavedReport = (id: string) => {
    const updated = savedReports.filter(r => r.id !== id);
    setSavedReports(updated);
    localStorage.setItem('savedReports', JSON.stringify(updated));
  };

  const addToHistory = (title: string, type: string) => {
    const newHistory: ReportHistory = {
      id: Date.now().toString(),
      title,
      type,
      createdAt: new Date().toISOString(),
    };
    const updated = [newHistory, ...reportHistory].slice(0, 50);
    setReportHistory(updated);
    localStorage.setItem('reportHistory', JSON.stringify(updated));
  };

  const clearAll = () => {
    if (confirm('Tem certeza que deseja limpar tudo?')) {
      setReport({ title: '', authors: '', description: '', type: 'Geral' });
      setPhotos([]);
      setCurrentThemeId('claro');
    }
  };

  const handleAddPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotos(prev => [
            ...prev,
            {
              id: Math.random().toString(36).substr(2, 9),
              url: event.target!.result as string,
              timestamp: new Date().toLocaleDateString('pt-BR'),
              caption: '',
            }
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
    
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setReport(prev => ({ ...prev, [name]: value }));
  };

  const handleDescriptionChange = (content: string) => {
    setReport(prev => ({ ...prev, description: content }));
  };

  const handleCaptionChange = (id: string, caption: string) => {
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, caption } : p));
  };

  const removePhoto = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

  const rotatePhoto = (id: string) => {
    setPhotos(prev => prev.map(p => {
      if (p.id !== id) return p;
      
      const img = new Image();
      img.src = p.url;
      
      const canvas = document.createElement('canvas');
      canvas.width = img.height;
      canvas.height = img.width;
      const ctx = canvas.getContext('2d');
      if (!ctx) return p;
      
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      
      return { ...p, url: canvas.toDataURL('image/jpeg', 0.9) };
    }));
  };

  const startEditing = (photo: Photo) => {
    setEditingPhoto(photo);
    setRotation(0);
    setZoom(1);
    setCrop({ x: 0, y: 0 });
  };

  const onCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const saveEditedPhoto = async () => {
    if (editingPhoto && croppedAreaPixels) {
      try {
        const croppedImageUrl = await getCroppedImg(
          editingPhoto.url,
          croppedAreaPixels,
          rotation
        );
        setPhotos(prev => prev.map(p => 
          p.id === editingPhoto.id ? { ...p, url: croppedImageUrl } : p
        ));
        setEditingPhoto(null);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const t = translations[language];

  const generatePDF = async () => {
    if (!report.title) {
      alert('Por favor, insira um título para o relatório.');
      return;
    }
    if (photos.length === 0) {
      alert('Adicione pelo menos uma foto ao relatório.');
      return;
    }

    setIsGenerating(true);
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      let yPos = 20;
      let pageNum = 1;
      const totalPages = Math.ceil(photos.length / (isSummaryMode ? 8 : 12));

      // Header function
      const addHeader = () => {
        pdf.setFontSize(22);
        pdf.setTextColor(40, 40, 40);
        pdf.text(report.title, margin, yPos);
        
        // Report code if exists
        if (reportCode) {
          pdf.setFontSize(10);
          pdf.setTextColor(100, 100, 100);
          pdf.text(`Código: ${reportCode}`, pageWidth - margin - 30, yPos);
        }
      };

      // Footer function with page numbers and notes
      const addFooter = () => {
        const footerY = pageHeight - 10;
        
        // Page number
        pdf.setFontSize(9);
        pdf.setTextColor(150, 150, 150);
        const pageText = `${t.pageNumber} ${pageNum} ${t.of} ${pdf.getNumberOfPages()}`;
        pdf.text(pageText, pageWidth / 2, footerY, { align: 'center' });
        
        // Footer notes
        if (footerNotes) {
          pdf.setFontSize(8);
          pdf.setTextColor(120, 120, 120);
          const noteText = pdf.splitTextToSize(footerNotes, pageWidth - margin * 2);
          pdf.text(noteText, margin, footerY + 5);
        }
      };

      // First page header
      addHeader();
      yPos += 10;

      pdf.setFontSize(12);
      pdf.setTextColor(100, 100, 100);
      pdf.text(`${t.authors}: ${report.authors || 'Não informado'}`, margin, yPos);
      yPos += 7;
      pdf.text(`${t.type}: ${report.type}`, margin, yPos);
      pdf.text(`${t.generatePDF.split(' ')[0]}: ${new Date().toLocaleDateString(language === 'pt' ? 'pt-BR' : language === 'en' ? 'en-US' : 'es-ES')}`, pageWidth - margin - 40, yPos);
      yPos += 15;

      // Description (HTML)
      if (report.description && report.description !== '<p><br></p>') {
        pdf.setFontSize(14);
        pdf.setTextColor(60, 60, 60);
        pdf.text(`${t.description}:`, margin, yPos);
        yPos += 8;

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = report.description;
        tempDiv.style.width = `${pageWidth - margin * 2}mm`;
        tempDiv.style.fontSize = '12pt';
        tempDiv.style.color = '#334155';
        tempDiv.style.padding = '10px';
        tempDiv.style.margin = '0';
        tempDiv.style.backgroundColor = 'white';
        tempDiv.style.lineHeight = '1.5';
        tempDiv.style.position = 'absolute';
        tempDiv.style.left = '-9999px';
        tempDiv.style.top = '0';
        document.body.appendChild(tempDiv);

        const canvas = await html2canvas(tempDiv, { 
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff'
        });
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = pageWidth - margin * 2;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        pdf.addImage(imgData, 'PNG', margin, yPos, imgWidth, imgHeight);
        yPos += imgHeight + 15;
        document.body.removeChild(tempDiv);
      }

      // Photos
      const cols = isSummaryMode ? 4 : 4;
      const gap = 4;
      const photoWidth = (pageWidth - (margin * 2) - (gap * (cols - 1))) / cols;
      const photoHeight = photoWidth * 0.75;

      for (let i = 0; i < photos.length; i++) {
        const col = i % cols;
        const photosPerPage = isSummaryMode ? 8 : 12;
        const rowCount = Math.ceil(photosPerPage / cols);
        
        if (col === 0 && yPos + photoHeight + 15 > pageHeight - 20) {
          addFooter();
          pdf.addPage();
          pageNum++;
          yPos = 20;
          addHeader();
          yPos += 15;
        }

        const xPos = margin + col * (photoWidth + gap);
        const photo = photos[i];
        try {
          const roundedPhotoUrl = await getRoundedCanvasImage(photo.url);
          pdf.addImage(roundedPhotoUrl, 'JPEG', xPos, yPos, photoWidth, photoHeight);
          
          pdf.setFontSize(6);
          pdf.setTextColor(150, 150, 150);
          pdf.text(`${i + 1}. ${photo.timestamp}`, xPos, yPos + photoHeight + 3);

          if (photo.caption && !isSummaryMode) {
            pdf.setFontSize(7);
            pdf.setTextColor(60, 60, 60);
            const splitCaption = pdf.splitTextToSize(photo.caption, photoWidth);
            pdf.text(splitCaption, xPos, yPos + photoHeight + 7);
          }
        } catch (err) {
          console.error('Error adding image to PDF', err);
        }

        if (col === cols - 1 || i === photos.length - 1) {
          let maxRowHeight = photoHeight + 12;
          if (!isSummaryMode) {
            const rowPhotos = photos.slice(i - col, i + 1);
            const maxCaptionLines = Math.max(...rowPhotos.map(p => 
              p.caption ? pdf.splitTextToSize(p.caption, photoWidth).length : 0
            ));
            if (maxCaptionLines > 0) {
              maxRowHeight += (maxCaptionLines * 3);
            }
          }
          yPos += maxRowHeight;
        }
      }

      addFooter();

      const pdfBlob = pdf.output('blob') as Blob;
      const fileName = `${report.title.replace(/\s+/g, '_')}.pdf`;
      
      if (Capacitor.isNativePlatform()) {
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]);
          };
          reader.readAsDataURL(pdfBlob);
        });
        
        await Filesystem.writeFile({
          path: fileName,
          data: base64,
          directory: Directory.Documents,
        });
        
        const fileUri = await Filesystem.getUri({
          path: fileName,
          directory: Directory.Documents,
        });
        
        await Share.share({
          title: fileName,
          url: fileUri.uri,
          dialogTitle: 'Compartilhar PDF',
        });
      } else {
        const pdfUrl = URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        link.href = pdfUrl;
        link.target = '_blank';
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(pdfUrl), 1000);
        
        // Add to history
        addToHistory(report.title, report.type);
      }
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Ocorreu um erro ao gerar o PDF. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const quillModules = {
    toolbar: [
      ['bold', 'italic', 'underline'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['clean']
    ],
  };

  return (
    <div 
      className={cn(
        "min-h-screen transition-colors duration-300 font-sans",
        theme === 'dark' ? "text-white" : "text-slate-900"
      )}
      style={{ 
        '--accent-color': accentColor,
        backgroundColor: bgColor
      } as React.CSSProperties}
    >
      {/* Header */}
      <header className={cn(
        "sticky top-0 z-50 backdrop-blur-md border-b px-4 py-3 flex items-center justify-between",
        theme === 'dark' ? "bg-black/50 border-white/10" : "bg-white/50 border-black/5"
      )}>
        <div className="flex items-center gap-2">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-colors"
            style={{ backgroundColor: 'var(--accent-color)', boxShadow: `0 10px 15px -3px ${accentColor}33` }}
          >
            <FileText className="text-white w-6 h-6" />
          </div>
          <h1 className="font-bold text-lg tracking-tight hidden sm:block">ReportCam</h1>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-1">
          {/* Save Button - only icon */}
          <button 
            onClick={() => setShowSaveMenu(!showSaveMenu)}
            className={cn(
              "p-2 rounded-xl transition-all active:scale-95 border flex-shrink-0",
              theme === 'dark' ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-black/5 border-black/5 hover:bg-black/10"
            )}
            style={{ borderColor: showSaveMenu ? accentColor : 'transparent' }}
            title="Salvar"
          >
            <Save size={18} />
          </button>

          {/* Load Button - only icon */}
          <button 
            onClick={() => setShowLoadMenu(!showLoadMenu)}
            className={cn(
              "p-2 rounded-xl transition-all active:scale-95 border flex-shrink-0",
              theme === 'dark' ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-black/5 border-black/5 hover:bg-black/10"
            )}
            style={{ borderColor: showLoadMenu ? accentColor : 'transparent' }}
            title="Carregar"
          >
            <FolderOpen size={18} />
          </button>

          {/* History Button - only icon */}
          <button 
            onClick={() => setShowHistoryMenu(!showHistoryMenu)}
            className={cn(
              "p-2 rounded-xl transition-all active:scale-95 border flex-shrink-0",
              theme === 'dark' ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-black/5 border-black/5 hover:bg-black/10"
            )}
            style={{ borderColor: showHistoryMenu ? accentColor : 'transparent' }}
            title="Histórico"
          >
            <Clock size={18} />
          </button>

          {/* Gallery Toggle - only icon */}
          <button 
            onClick={() => setShowGallery(!showGallery)}
            className={cn(
              "p-2 rounded-xl transition-all active:scale-95 border flex-shrink-0",
              showGallery ? "border-[var(--accent-color)]" : (theme === 'dark' ? "bg-white/5 border-white/10" : "bg-black/5 border-black/5")
            )}
            title="Galeria"
          >
            <Eye size={18} />
          </button>

          {/* View Mode Toggle - only icon */}
          <button 
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className={cn(
              "p-2 rounded-xl transition-all active:scale-95 border flex-shrink-0",
              theme === 'dark' ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-black/5 border-black/5 hover:bg-black/10"
            )}
            title={viewMode === 'grid' ? 'Lista' : 'Grade'}
          >
            {viewMode === 'grid' ? <List size={18} /> : <Grid size={18} />}
          </button>

          {/* Language Toggle - only icon with language code */}
          <button 
            onClick={() => setLanguage(language === 'pt' ? 'en' : language === 'en' ? 'es' : 'pt')}
            className={cn(
              "p-2 rounded-xl transition-all active:scale-95 border flex-shrink-0",
              theme === 'dark' ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-black/5 border-black/5 hover:bg-black/10"
            )}
            title={t.language}
          >
            <Globe size={18} />
          </button>

          {/* Summary Mode Toggle */}
          <button 
            onClick={() => setIsSummaryMode(!isSummaryMode)}
            className={cn(
              "p-2 rounded-xl transition-all active:scale-95 border flex-shrink-0",
              isSummaryMode ? "border-[var(--accent-color)]" : (theme === 'dark' ? "bg-white/5 border-white/10" : "bg-black/5 border-black/5")
            )}
            title={t.summaryMode}
          >
            {isSummaryMode ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>

          {/* Slide Show */}
          {photos.length > 0 && (
            <button 
              onClick={() => { setSlideShowIndex(0); setShowSlideShow(true); }}
              className={cn(
                "p-2 rounded-xl transition-all active:scale-95 border flex-shrink-0",
                theme === 'dark' ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-black/5 border-black/5 hover:bg-black/10"
              )}
              title={t.slideShow}
            >
              <Play size={18} />
            </button>
          )}

          <div className="relative flex-shrink-0">
            <button 
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className={cn(
                "flex items-center gap-1 p-2 rounded-xl transition-all active:scale-95 border",
                theme === 'dark' ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-black/5 border-black/5 hover:bg-black/10"
              )}
              style={{ borderColor: showThemeMenu ? accentColor : 'transparent' }}
            >
              <div 
                className="w-5 h-5 rounded-md flex items-center justify-center"
                style={{ backgroundColor: accentColor }}
              >
                {currentTheme.icon}
              </div>
              <ChevronDown size={16} className={cn("transition-transform", showThemeMenu && "rotate-180")} />
            </button>
          </div>
          
          <button 
            onClick={clearAll}
            className={cn(
              "p-2 rounded-lg text-sm font-medium transition-all active:scale-95 flex-shrink-0",
              theme === 'dark' ? "bg-red-500/10 text-red-400 hover:bg-red-500/20" : "bg-red-50 text-red-600 hover:bg-red-100"
            )}
            title="Limpar"
          >
            <Trash2 size={18} />
          </button>

          {/* Offline Indicator */}
          {!isOnline && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/20 text-amber-600 text-xs flex-shrink-0">
              <WifiOff size={14} />
            </div>
          )}
        </div>
      </header>

      {/* Theme Selector Menu */}
      <AnimatePresence>
        {showThemeMenu && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={cn(
              "overflow-hidden border-b relative z-40",
              theme === 'dark' ? "bg-[#111] border-white/5" : "bg-white border-black/5"
            )}
          >
            <div className="max-w-4xl mx-auto px-4 py-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-widest opacity-60">Escolher Tema</h3>
                <button 
                  onClick={() => setShowThemeMenu(false)}
                  className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-full"
                >
                  <X size={16} />
                </button>
              </div>
              
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setCurrentThemeId(t.id);
                      setShowThemeMenu(false);
                    }}
                    className={cn(
                      "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all active:scale-95",
                      currentThemeId === t.id ? "scale-105 shadow-lg" : "hover:scale-[1.02]"
                    )}
                    style={{ 
                      backgroundColor: t.mode === 'dark' ? '#1a1a1a' : '#f8f8f8',
                      borderColor: currentThemeId === t.id ? t.accentColor : (t.mode === 'dark' ? '#333' : '#e5e5e5'),
                      color: t.mode === 'dark' ? '#fff' : '#1a1a1a'
                    }}
                  >
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: t.accentColor }}
                    >
                      {t.icon}
                    </div>
                    <span className="text-xs font-medium">{t.name}</span>
                  </button>
                ))}
              </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Save Menu */}
        <AnimatePresence>
          {showSaveMenu && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className={cn(
                "overflow-hidden border-b relative z-40",
                theme === 'dark' ? "bg-[#111] border-white/5" : "bg-white border-black/5"
              )}
            >
              <div className="max-w-4xl mx-auto px-4 py-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold uppercase tracking-widest opacity-60">Salvar Relatório</h3>
                  <button onClick={() => setShowSaveMenu(false)} className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-full">
                    <X size={16} />
                  </button>
                </div>
                <div className="space-y-2">
                  <p className="text-sm opacity-70">Título: {report.title || 'Sem título'}</p>
                  <p className="text-sm opacity-70">Fotos: {photos.length}</p>
                  <button 
                    onClick={saveReport}
                    className="w-full py-2 px-4 rounded-xl font-medium text-white transition-all"
                    style={{ backgroundColor: accentColor }}
                  >
                    Salvar Sekarang
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Load Menu */}
        <AnimatePresence>
          {showLoadMenu && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className={cn(
                "overflow-hidden border-b relative z-40",
                theme === 'dark' ? "bg-[#111] border-white/5" : "bg-white border-black/5"
              )}
            >
              <div className="max-w-4xl mx-auto px-4 py-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold uppercase tracking-widest opacity-60">Carregar Relatório</h3>
                  <button onClick={() => setShowLoadMenu(false)} className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-full">
                    <X size={16} />
                  </button>
                </div>
                {savedReports.length === 0 ? (
                  <p className="text-sm opacity-50 text-center py-4">Nenhum relatório salvo</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {savedReports.map(saved => (
                      <div key={saved.id} className={cn(
                        "flex items-center justify-between p-3 rounded-xl border",
                        theme === 'dark' ? "border-white/10" : "border-slate-200"
                      )}>
                        <div>
                          <p className="font-medium">{saved.report.title}</p>
                          <p className="text-xs opacity-50">{saved.photos.length} fotos • {new Date(saved.updatedAt).toLocaleDateString('pt-BR')}</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => loadReport(saved)} className="p-2 rounded-lg text-white" style={{ backgroundColor: accentColor }}>
                            <Check size={16} />
                          </button>
                          <button onClick={() => deleteSavedReport(saved.id)} className="p-2 rounded-lg bg-red-500/20 text-red-500">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History Menu */}
        <AnimatePresence>
          {showHistoryMenu && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className={cn(
                "overflow-hidden border-b relative z-40",
                theme === 'dark' ? "bg-[#111] border-white/5" : "bg-white border-black/5"
              )}
            >
              <div className="max-w-4xl mx-auto px-4 py-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold uppercase tracking-widest opacity-60">Histórico de Relatórios</h3>
                  <button onClick={() => setShowHistoryMenu(false)} className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-full">
                    <X size={16} />
                  </button>
                </div>
                {reportHistory.length === 0 ? (
                  <p className="text-sm opacity-50 text-center py-4">Nenhum histórico ainda</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {reportHistory.map(history => (
                      <div key={history.id} className={cn(
                        "flex items-center justify-between p-3 rounded-xl border",
                        theme === 'dark' ? "border-white/10" : "border-slate-200"
                      )}>
                        <div>
                          <p className="font-medium">{history.title}</p>
                          <p className="text-xs opacity-50">{history.type} • {new Date(history.createdAt).toLocaleDateString('pt-BR')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      <main className="max-w-4xl mx-auto p-4 sm:p-6 space-y-8">
        {/* Form Section */}
        <section className={cn(
          "p-6 rounded-2xl shadow-sm border space-y-6",
          theme === 'dark' ? "bg-[#141414] border-white/5" : "bg-white border-black/5"
        )}>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider opacity-60 flex items-center gap-2">
                <Type size={14} /> Título do Relatório
              </label>
              <input 
                type="text"
                name="title"
                value={report.title}
                onChange={handleInputChange}
                placeholder="Ex: Inspeção Predial - Bloco A"
                className={cn(
                  "w-full px-4 py-3 rounded-xl border outline-none transition-all",
                  theme === 'dark' ? "bg-[#1a1a1a] border-white/10 text-white placeholder-white/50" : "bg-slate-50 border-slate-200 text-slate-900"
                )}
                style={{ color: theme === 'dark' ? '#fff' : '#1a1a1a' }}
                onFocus={(e) => e.currentTarget.style.boxShadow = `0 0 0 2px var(--accent-color)`}
                onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider opacity-60 flex items-center gap-2">
                  <User size={14} /> Autores
                </label>
                <input 
                  type="text"
                  name="authors"
                  value={report.authors}
                  onChange={handleInputChange}
                  placeholder="Seu nome ou equipe"
                  className={cn(
                    "w-full px-4 py-3 rounded-xl border outline-none transition-all",
                    theme === 'dark' ? "bg-[#1a1a1a] border-white/10 text-white placeholder-white/50" : "bg-slate-50 border-slate-200 text-slate-900"
                  )}
                  style={{ color: theme === 'dark' ? '#fff' : '#1a1a1a' }}
                  onFocus={(e) => e.currentTarget.style.boxShadow = `0 0 0 2px var(--accent-color)`}
                  onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider opacity-60 flex items-center gap-2">
                  <Calendar size={14} /> Tipo de Relatório
                </label>
                <select 
                  name="type"
                  value={report.type}
                  onChange={handleInputChange}
                  className={cn(
                    "w-full px-4 py-3 rounded-xl border outline-none transition-all appearance-none",
                    theme === 'dark' ? "bg-[#1a1a1a] border-white/10 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  )}
                  style={{ color: theme === 'dark' ? '#fff' : '#1a1a1a' }}
                  onFocus={(e) => e.currentTarget.style.boxShadow = `0 0 0 2px var(--accent-color)`}
                  onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
                >
                  <option value="Geral" className={theme === 'dark' ? "bg-[#1a1a1a] text-white" : "bg-white text-slate-900"}>Geral</option>
                  <option value="Inspeção Sensitiva" className={theme === 'dark' ? "bg-[#1a1a1a] text-white" : "bg-white text-slate-900"}>Inspeção Sensitiva</option>
                  <option value="Man. Preventiva" className={theme === 'dark' ? "bg-[#1a1a1a] text-white" : "bg-white text-slate-900"}>Man. Preventiva</option>
                  <option value="Man. Corretiva" className={theme === 'dark' ? "bg-[#1a1a1a] text-white" : "bg-white text-slate-900"}>Man. Corretiva</option>
                  <option value="Inspeção" className={theme === 'dark' ? "bg-[#1a1a1a] text-white" : "bg-white text-slate-900"}>Inspeção</option>
                  <option value="Manutenção" className={theme === 'dark' ? "bg-[#1a1a1a] text-white" : "bg-white text-slate-900"}>Manutenção</option>
                  <option value="Segurança" className={theme === 'dark' ? "bg-[#1a1a1a] text-white" : "bg-white text-slate-900"}>Segurança</option>
                  <option value="Progresso" className={theme === 'dark' ? "bg-[#1a1a1a] text-white" : "bg-white text-slate-900"}>Progresso</option>
                </select>
              </div>
            </div>

            {/* Report Code */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider opacity-60 flex items-center gap-2">
                <Hash size={14} /> {t.reportCode}
              </label>
              <input 
                type="text"
                value={reportCode}
                onChange={(e) => setReportCode(e.target.value)}
                placeholder={t.reportCodePlaceholder}
                className={cn(
                  "w-full px-4 py-3 rounded-xl border outline-none transition-all",
                  theme === 'dark' ? "bg-[#1a1a1a] border-white/10 text-white placeholder-white/50" : "bg-slate-50 border-slate-200 text-slate-900"
                )}
                onFocus={(e) => e.currentTarget.style.boxShadow = `0 0 0 2px var(--accent-color)`}
                onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
              />
            </div>

            {/* Footer Notes */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider opacity-60 flex items-center gap-2">
                <StickyNote size={14} /> {t.footerNotes}
              </label>
              <textarea 
                value={footerNotes}
                onChange={(e) => setFooterNotes(e.target.value)}
                placeholder={t.footerNotesPlaceholder}
                rows={2}
                className={cn(
                  "w-full px-4 py-3 rounded-xl border outline-none transition-all resize-none",
                  theme === 'dark' ? "bg-[#1a1a1a] border-white/10 text-white placeholder-white/50" : "bg-slate-50 border-slate-200 text-slate-900"
                )}
                onFocus={(e) => e.currentTarget.style.boxShadow = `0 0 0 2px var(--accent-color)`}
                onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider opacity-60 flex items-center gap-2">
                <FileText size={14} /> Descrição Detalhada
              </label>
              <div className={cn(
                "rounded-xl overflow-hidden border",
                theme === 'dark' ? "border-white/10" : "border-slate-200"
              )}>
                <ReactQuill 
                  theme="snow"
                  value={report.description}
                  onChange={handleDescriptionChange}
                  modules={quillModules}
                  placeholder="Descreva o objetivo deste relatório com formatação..."
                  className={cn(
                    "quill-editor",
                    theme === 'dark' ? "bg-white/5 text-white" : "bg-slate-50 text-slate-900"
                  )}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Photos Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <ImageIcon style={{ color: 'var(--accent-color)' }} /> Fotos
              <span className="text-sm font-normal opacity-50 ml-2">({photos.length})</span>
            </h2>
            
            <div className="flex gap-2">
              <button 
                onClick={() => cameraInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 text-white rounded-xl font-medium shadow-lg transition-all active:scale-95"
                style={{ backgroundColor: 'var(--accent-color)', boxShadow: `0 10px 15px -3px ${accentColor}33` }}
              >
                <Camera size={18} />
                <span className="hidden sm:inline">Câmera</span>
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all active:scale-95 border",
                  theme === 'dark' ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-white border-slate-200 hover:bg-slate-50"
                )}
                style={{ color: 'var(--accent-color)', borderColor: `${accentColor}44` }}
              >
                <Plus size={18} />
                <span className="hidden sm:inline">Galeria</span>
              </button>
            </div>
          </div>

          {/* Hidden Inputs */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleAddPhotos} 
            accept="image/*" 
            multiple 
            className="hidden" 
          />
          <input 
            type="file" 
            ref={cameraInputRef} 
            onChange={handleAddPhotos} 
            accept="image/*" 
            capture="environment" 
            className="hidden" 
          />

          {photos.length === 0 ? (
            <div className={cn(
              "flex flex-col items-center justify-center py-16 px-4 rounded-3xl border-2 border-dashed transition-all",
              theme === 'dark' ? "border-white/10 bg-white/[0.02]" : "border-slate-200 bg-slate-50/50"
            )}>
              <div className="w-16 h-16 bg-slate-200 dark:bg-white/10 rounded-full flex items-center justify-center mb-4">
                <ImageIcon className="opacity-40" size={32} />
              </div>
              <p className="text-center font-medium opacity-60">Nenhuma foto adicionada ainda.</p>
              <p className="text-center text-sm opacity-40 mt-1">Use a câmera ou selecione da galeria.</p>
            </div>
          ) : showGallery ? (
            /* Gallery View - Full screen photo viewer */
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold uppercase tracking-widest opacity-60">Galeria ({photos.length} fotos)</h3>
                <button onClick={() => setShowGallery(false)} className="p-2 rounded-lg bg-red-500/20 text-red-500">
                  <X size={18} />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {photos.map((photo, index) => (
                  <div 
                    key={photo.id}
                    onClick={() => { setSelectedPhotoIndex(index); setShowGallery(true); }}
                    className="aspect-square rounded-xl overflow-hidden cursor-pointer relative group"
                  >
                    <img src={photo.url} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white font-bold text-lg">{index + 1}</span>
                    </div>
                  </div>
                ))}
              </div>
              {selectedPhotoIndex !== null && (
                <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
                  <button onClick={() => setSelectedPhotoIndex(null)} className="absolute top-4 right-4 p-2 text-white">
                    <X size={24} />
                  </button>
                  <button 
                    onClick={() => setSelectedPhotoIndex(prev => prev !== null && prev > 0 ? prev - 1 : prev)}
                    className="absolute left-4 p-2 text-white"
                  >
                    <ChevronLeft size={32} />
                  </button>
                  <img src={photos[selectedPhotoIndex].url} alt="" className="max-h-[80vh] max-w-full object-contain" />
                  <button 
                    onClick={() => setSelectedPhotoIndex(prev => prev !== null && prev < photos.length - 1 ? prev + 1 : prev)}
                    className="absolute right-4 p-2 text-white"
                  >
                    <ChevronDown size={32} className="rotate-90" />
                  </button>
                  <div className="absolute bottom-4 text-white text-center">
                    <p className="font-medium">{selectedPhotoIndex + 1} / {photos.length}</p>
                    {photos[selectedPhotoIndex].caption && (
                      <p className="text-sm opacity-70 mt-1">{photos[selectedPhotoIndex].caption}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : viewMode === 'list' ? (
            /* List View with reordering */
            <div className="space-y-3">
              <p className="text-xs opacity-50 text-center">Arraste para reordenar as fotos</p>
              {photos.map((photo, index) => (
                <motion.div 
                  key={photo.id}
                  layout
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border",
                    theme === 'dark' ? "border-white/10 bg-white/5" : "border-slate-200 bg-white"
                  )}
                >
                  <div className="cursor-grab text-gray-400 hover:text-gray-600">
                    <GripVertical size={20} />
                  </div>
                  <span className="text-xs font-mono opacity-50 w-6">{index + 1}</span>
                  <img src={photo.url} alt="" className="w-16 h-16 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <input 
                      type="text"
                      value={photo.caption || ''}
                      onChange={(e) => handleCaptionChange(photo.id, e.target.value)}
                      placeholder="Legenda..."
                      className={cn(
                        "w-full px-2 py-1 text-sm rounded border outline-none",
                        theme === 'dark' ? "bg-transparent border-white/10 text-white" : "bg-transparent border-slate-200"
                      )}
                    />
                    <p className="text-[10px] opacity-40 mt-1">{photo.timestamp}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => startEditing(photo)} className="p-1.5 rounded-lg" style={{ backgroundColor: accentColor }}>
                      <Crop size={14} className="text-white" />
                    </button>
                    <button onClick={() => removePhoto(photo.id)} className="p-1.5 rounded-lg bg-red-500/20 text-red-500">
                      <X size={14} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {photos.map((photo) => (
                  <motion.div 
                    key={photo.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col gap-2"
                  >
                    <div className={cn(
                      "group relative aspect-square rounded-2xl overflow-hidden border shadow-sm",
                      theme === 'dark' ? "border-white/10" : "border-slate-200"
                    )}>
                      <img 
                        src={photo.url} 
                        alt="Relatório" 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                        <button 
                          onClick={() => startEditing(photo)}
                          className="p-1.5 text-white rounded-lg shadow-lg"
                          style={{ backgroundColor: 'var(--accent-color)' }}
                          title="Cortar Foto"
                        >
                          <Crop size={16} />
                        </button>
                        <button 
                          onClick={() => rotatePhoto(photo.id)}
                          className="p-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 shadow-lg"
                          title="Girar Foto"
                        >
                          <RotateCw size={16} />
                        </button>
                        <button 
                          onClick={() => removePhoto(photo.id)}
                          className="p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 shadow-lg"
                          title="Remover Foto"
                        >
                          <X size={16} />
                        </button>
                      </div>
                      
                      <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-all">
                        <p className="text-[10px] text-white/80 font-mono truncate">
                          {photo.timestamp}
                        </p>
                      </div>
                    </div>
                    
                    <input 
                      type="text"
                      value={photo.caption || ''}
                      onChange={(e) => handleCaptionChange(photo.id, e.target.value)}
                      placeholder="Adicionar legenda..."
                      className={cn(
                        "w-full px-3 py-2 text-sm rounded-xl border outline-none transition-all",
                        theme === 'dark' ? "bg-white/5 border-white/10 text-white" : "bg-white border-slate-200 text-slate-900"
                      )}
                      onFocus={(e) => e.currentTarget.style.boxShadow = `0 0 0 2px var(--accent-color)`}
                      onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* Actions Footer */}
        <div className="pt-8 pb-12">
          <button 
            onClick={generatePDF}
            disabled={isGenerating || photos.length === 0}
            className={cn(
              "w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold text-lg shadow-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-white"
            )}
            style={{ 
              backgroundColor: isGenerating || photos.length === 0 ? '#666' : 'var(--accent-color)',
              boxShadow: isGenerating || photos.length === 0 ? 'none' : `0 20px 25px -5px ${accentColor}33`
            }}
          >
            {isGenerating ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Download size={24} />
                {t.generatePDF}
              </>
            )}
          </button>
          <p className="text-center text-xs opacity-40 mt-4">
            {isSummaryMode 
              ? 'Modo resumido: fotos numeradas sem legendas detalhadas.'
              : 'O PDF incluirá o título, autores, descrição formatada e todas as fotos editadas.'}
          </p>
        </div>
      </main>

      {/* Slide Show Modal */}
      <AnimatePresence>
        {showSlideShow && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex flex-col"
          >
            <div className="p-4 flex items-center justify-between border-b border-white/10">
              <button 
                onClick={() => setShowSlideShow(false)}
                className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
              >
                <X size={24} />
                <span>Fechar</span>
              </button>
              <span className="text-white font-medium">{slideShowIndex + 1} / {photos.length}</span>
              <div className="w-16" />
            </div>
            
            <div className="flex-1 flex items-center justify-center p-4">
              <img 
                src={photos[slideShowIndex].url} 
                alt=""
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div className="p-4 border-t border-white/10">
              {photos[slideShowIndex].caption && (
                <p className="text-white text-center mb-4">{photos[slideShowIndex].caption}</p>
              )}
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => setSlideShowIndex(Math.max(0, slideShowIndex - 1))}
                  disabled={slideShowIndex === 0}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-white disabled:opacity-50"
                  style={{ backgroundColor: accentColor }}
                >
                  <ChevronLeft size={20} />
                  <span>Anterior</span>
                </button>
                <div className="flex gap-1">
                  {photos.map((_, idx) => (
                    <div 
                      key={idx}
                      className={`w-2 h-2 rounded-full ${idx === slideShowIndex ? 'bg-white' : 'bg-white/30'}`}
                    />
                  ))}
                </div>
                <button 
                  onClick={() => setSlideShowIndex(Math.min(photos.length - 1, slideShowIndex + 1))}
                  disabled={slideShowIndex === photos.length - 1}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-white disabled:opacity-50"
                  style={{ backgroundColor: accentColor }}
                >
                  <span>Próxima</span>
                  <ChevronDown size={20} className="rotate-90" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Photo Editor Modal */}
      <AnimatePresence>
        {editingPhoto && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex flex-col"
          >
            <div className="p-4 flex items-center justify-between border-b border-white/10">
              <button 
                onClick={() => setEditingPhoto(null)}
                className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
              >
                <ChevronLeft size={24} />
                <span>Cancelar</span>
              </button>
              <h3 className="font-bold text-white">Editar Foto</h3>
              <button 
                onClick={saveEditedPhoto}
                className="flex items-center gap-2 text-white px-4 py-2 rounded-xl font-bold active:scale-95 transition-all"
                style={{ backgroundColor: 'var(--accent-color)' }}
              >
                <Check size={20} />
                Salvar
              </button>
            </div>

            <div className="relative flex-1 bg-[#050505]">
              <Cropper
                image={editingPhoto.url}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={4 / 3}
                onCropChange={setCrop}
                onRotationChange={setRotation}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>

            <div className="p-6 bg-black border-t border-white/10 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-white/40">
                  <span>Zoom</span>
                  <span>{Math.round(zoom * 100)}%</span>
                </div>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  aria-labelledby="Zoom"
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                  style={{ accentColor: 'var(--accent-color)' }}
                />
              </div>

              <div className="flex items-center justify-center gap-8">
                <button 
                  onClick={() => setRotation(prev => (prev - 90) % 360)}
                  className="flex flex-col items-center gap-2 text-white/60 hover:text-white transition-colors"
                >
                  <RotateCw size={24} className="rotate-[-90deg]" />
                  <span className="text-[10px] font-bold uppercase">Girar Esq</span>
                </button>
                <button 
                  onClick={() => setRotation(prev => (prev + 90) % 360)}
                  className="flex flex-col items-center gap-2 text-white/60 hover:text-white transition-colors"
                >
                  <RotateCw size={24} />
                  <span className="text-[10px] font-bold uppercase">Girar Dir</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .quill-editor .ql-toolbar {
          border: none !important;
          border-bottom: 1px solid rgba(0,0,0,0.05) !important;
          background: rgba(0,0,0,0.02);
        }
        .dark .quill-editor .ql-toolbar {
          border-bottom: 1px solid rgba(255,255,255,0.05) !important;
          background: rgba(255,255,255,0.02);
        }
        .quill-editor .ql-container {
          border: none !important;
          min-height: 150px;
          font-family: inherit;
          font-size: 1rem;
        }
        .dark .quill-editor .ql-stroke {
          stroke: #fff !important;
        }
        .dark .quill-editor .ql-fill {
          fill: #fff !important;
        }
        .dark .quill-editor .ql-picker {
          color: #fff !important;
        }
        .dark .quill-editor .ql-picker-options {
          background-color: #1a1a1a !important;
          border: 1px solid rgba(255,255,255,0.1) !important;
        }
      `}</style>
    </div>
  );
}
