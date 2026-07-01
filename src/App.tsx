import { useState, useMemo } from 'react';
import { Battery, BatteryCharging, Clock, Zap, Info, Settings, X } from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [batteryCapacity, setBatteryCapacity] = useState<number | ''>(50);
  const [currentPercentage, setCurrentPercentage] = useState<number | ''>(20);
  const [targetPercentage, setTargetPercentage] = useState<number | ''>(80);
  const [amperage, setAmperage] = useState<number | ''>(16);
  const [voltage, setVoltage] = useState<number | ''>(230);
  const [electricityPrice, setElectricityPrice] = useState<number | ''>(0.15);
  const [includeTaxes, setIncludeTaxes] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [startTime, setStartTime] = useState<string>(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });

  const results = useMemo(() => {
    const cap = Number(batteryCapacity);
    const curr = Number(currentPercentage);
    const target = Number(targetPercentage);
    const amps = Number(amperage);
    const volts = Number(voltage);

    if (
      cap <= 0 ||
      curr < 0 ||
      curr > 100 ||
      target < 0 ||
      target > 100 ||
      amps <= 0 ||
      volts <= 0
    ) {
      return null;
    }

    if (target <= curr) {
      return { 
        hours: 0, 
        minutes: 0, 
        energyNeeded: 0, 
        powerKw: (volts * amps) / 1000, 
        cost: 0, 
        baseCost: 0, 
        taxes: 0,
        readyTime: startTime || '00:00',
        daysAdded: 0
      };
    }

    const energyNeeded = cap * ((target - curr) / 100); // in kWh
    const powerKw = (volts * amps) / 1000; // in kW
    const timeInHours = energyNeeded / powerKw;
    
    let baseCost = energyNeeded * (Number(electricityPrice) || 0);
    let cost = baseCost;
    let taxes = 0;
    
    if (includeTaxes) {
      const iee = baseCost * 0.0511269632; // Impuesto Especial sobre la Electricidad
      const iva = (baseCost + iee) * 0.21; // IVA (21%)
      taxes = iee + iva;
      cost = baseCost + taxes;
    }

    let hours = Math.floor(timeInHours);
    let minutes = Math.round((timeInHours - hours) * 60);
    if (minutes === 60) {
      hours += 1;
      minutes = 0;
    }

    let endHours = 0;
    let endMinutes = 0;
    let daysAdded = 0;

    if (startTime) {
      const [startH, startM] = startTime.split(':').map(Number);
      const totalMins = startM + minutes;
      const extraH = Math.floor(totalMins / 60);
      endMinutes = totalMins % 60;

      const totalHours = startH + hours + extraH;
      endHours = totalHours % 24;
      daysAdded = Math.floor(totalHours / 24);
    }

    const readyTime = `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;

    return {
      hours,
      minutes,
      energyNeeded,
      powerKw,
      cost,
      baseCost,
      taxes,
      readyTime,
      daysAdded
    };
  }, [batteryCapacity, currentPercentage, targetPercentage, amperage, voltage, electricityPrice, includeTaxes, startTime]);

  return (
    <div className={`flex flex-col min-h-screen p-4 md:p-8 font-sans overflow-x-hidden transition-colors duration-300 ${theme === 'dark' ? 'bg-[#0A0E17] text-slate-200' : 'bg-slate-50 text-slate-700'}`}>
      {/* Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cyan-500 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.4)]">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className={`text-2xl font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>VoltCalc <span className="text-cyan-500 font-normal">v2.4</span></h1>
            <p className={`text-xs uppercase tracking-widest font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>EV Charging Precision Tool</p>
          </div>
        </div>
        <div className="flex gap-3 items-center">
          <div className={`hidden sm:block px-4 py-2 border rounded-full text-xs font-medium ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700 text-slate-300' : 'bg-white border-slate-200 text-slate-600 shadow-sm'}`}>Phase (230V)</div>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className={`p-2 sm:px-4 sm:py-2 border rounded-full text-xs font-medium transition-colors flex items-center gap-2 ${theme === 'dark' ? 'bg-slate-800/50 border-cyan-900/50 text-cyan-400 hover:bg-slate-800 hover:border-cyan-500' : 'bg-white border-cyan-200 text-cyan-600 hover:bg-slate-50 hover:border-cyan-400 shadow-sm'}`}
          >
            <Settings className="w-5 h-5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Ajustes</span>
          </button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Inputs Sidebar */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          <div className={`p-5 sm:p-6 rounded-2xl flex flex-col gap-5 sm:gap-6 border ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 sm:mb-3 tracking-wider">Capacidad Batería (kWh)</label>
              <div className="relative">
                <input
                  type="number"
                  value={batteryCapacity}
                  onChange={(e) => setBatteryCapacity(e.target.value === '' ? '' : Number(e.target.value))}
                  className={`w-full border rounded-xl px-4 py-3 sm:py-4 text-lg sm:text-xl font-semibold focus:outline-none focus:border-cyan-500 transition-colors shadow-inner ${theme === 'dark' ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">kWh</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 sm:mb-3 tracking-wider">Actual %</label>
                <div className="relative">
                  <input
                    type="number"
                    value={currentPercentage}
                    onChange={(e) => setCurrentPercentage(e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full border rounded-xl px-4 py-3 sm:py-4 text-lg sm:text-xl font-semibold focus:outline-none focus:border-cyan-500 transition-colors shadow-inner ${theme === 'dark' ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">%</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 sm:mb-3 tracking-wider">Objetivo %</label>
                <div className="relative">
                  <input
                    type="number"
                    value={targetPercentage}
                    onChange={(e) => setTargetPercentage(e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full border rounded-xl px-4 py-3 sm:py-4 text-lg sm:text-xl font-semibold focus:outline-none focus:border-cyan-500 transition-colors shadow-inner ${theme === 'dark' ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">%</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 sm:mb-3 tracking-wider">Amperaje (A)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={amperage}
                    onChange={(e) => setAmperage(e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full border rounded-xl px-4 py-3 sm:py-4 text-lg sm:text-xl font-semibold text-cyan-500 focus:outline-none focus:border-cyan-500 transition-colors shadow-inner ${theme === 'dark' ? 'bg-slate-950 border-slate-700 text-cyan-400' : 'bg-slate-50 border-slate-300'}`}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">A</span>
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 sm:mb-3 tracking-wider">Voltaje (V)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={voltage}
                    onChange={(e) => setVoltage(e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full border rounded-xl px-4 py-3 sm:py-4 text-lg sm:text-xl font-semibold focus:outline-none focus:border-cyan-500 transition-colors shadow-inner ${theme === 'dark' ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">V</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 sm:mb-3 tracking-wider">Hora de Conexión</label>
              <div className="relative">
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className={`w-full border rounded-xl px-4 py-3 sm:py-4 text-lg sm:text-xl font-semibold focus:outline-none focus:border-cyan-500 transition-colors shadow-inner ${theme === 'dark' ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Results Main View */}
        <main className="lg:col-span-8 flex flex-col gap-6">
          <div className={`relative flex-1 border rounded-[2.5rem] p-6 sm:p-10 overflow-hidden flex flex-col items-center justify-center min-h-[320px] sm:min-h-[400px] transition-colors ${theme === 'dark' ? 'bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800' : 'bg-gradient-to-br from-white to-slate-50 border-slate-200 shadow-md'}`}>
            <div className={`absolute -right-20 -bottom-20 w-80 h-80 blur-[100px] rounded-full pointer-events-none ${theme === 'dark' ? 'bg-cyan-500/5' : 'bg-cyan-500/10'}`}></div>
            
            {results && results.hours === 0 && results.minutes === 0 && Number(targetPercentage) <= Number(currentPercentage) ? (
              <div className="text-center space-y-3 relative z-10">
                <Info className="w-8 h-8 text-slate-500 mx-auto" />
                <p className={`font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>El nivel objetivo debe ser mayor al actual.</p>
              </div>
            ) : results ? (
              <div className="text-center space-y-4 relative z-10 w-full flex flex-col items-center">
                <p className="text-slate-500 text-xs sm:text-sm font-bold uppercase tracking-[0.2em]">Tiempo Estimado Restante</p>
                <div className="flex items-baseline justify-center gap-1 sm:gap-2">
                  <span className={`text-6xl sm:text-8xl md:text-[100px] lg:text-[140px] font-black leading-none drop-shadow-[0_0_30px_rgba(255,255,255,0.1)] ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{results.hours}</span>
                  <span className="text-xl sm:text-3xl lg:text-4xl font-bold text-cyan-500">h</span>
                  <span className={`text-6xl sm:text-8xl md:text-[100px] lg:text-[140px] font-black leading-none drop-shadow-[0_0_30px_rgba(255,255,255,0.1)] ml-2 sm:ml-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{results.minutes}</span>
                  <span className="text-xl sm:text-3xl lg:text-4xl font-bold text-cyan-500 uppercase">m</span>
                </div>
                <p className="text-slate-500 text-sm sm:text-base lg:text-lg">
                  Para cargar <span className={`font-bold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>{results.energyNeeded.toFixed(1)} kWh</span> a <span className={`font-bold ${theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'}`}>{results.powerKw.toFixed(1)} kW</span>
                </p>

                {/* Progress Bar Visual */}
                <div className={`w-full max-w-lg mt-6 sm:mt-12 h-6 sm:h-8 rounded-2xl p-1 sm:p-1.5 border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
                  <div className="flex h-full w-full rounded-xl overflow-hidden relative">
                    <div className={`h-full transition-all duration-500 ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-300'}`} style={{ width: `${Math.max(0, Math.min(100, Number(currentPercentage)))}%` }}></div>
                    <div className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all duration-500" style={{ width: `${Math.max(0, Math.min(100, Number(targetPercentage) - Number(currentPercentage)))}%` }}></div>
                    <div className={`h-full flex-1 transition-all duration-500 ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
                  </div>
                </div>
                <div className="w-full max-w-lg mt-3 flex justify-between px-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">{currentPercentage || 0}% (Actual)</span>
                  <span className={`text-[10px] font-bold uppercase ${theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'}`}>{targetPercentage || 0}% (Objetivo)</span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">100%</span>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-3 relative z-10">
                <Info className="w-8 h-8 text-slate-500 mx-auto" />
                <p className={`font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Introduce valores válidos para calcular.</p>
              </div>
            )}
          </div>

          {/* Summary Grid */}
          {results && !(results.hours === 0 && results.minutes === 0 && Number(targetPercentage) <= Number(currentPercentage)) && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
              <div className={`p-4 sm:p-6 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                <p className="text-slate-500 text-[9px] sm:text-[10px] font-bold uppercase mb-1 sm:mb-2 line-clamp-1">Potencia</p>
                <p className={`text-lg sm:text-xl lg:text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{results.powerKw.toFixed(2)} <span className="text-xs sm:text-sm font-medium text-slate-500">kW</span></p>
              </div>
              <div className={`p-4 sm:p-6 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                <p className="text-slate-500 text-[9px] sm:text-[10px] font-bold uppercase mb-1 sm:mb-2 line-clamp-1">Energía</p>
                <p className={`text-lg sm:text-xl lg:text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{results.energyNeeded.toFixed(1)} <span className="text-xs sm:text-sm font-medium text-slate-500">kWh</span></p>
              </div>
              <div className={`p-4 sm:p-6 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                <p className="text-slate-500 text-[9px] sm:text-[10px] font-bold uppercase mb-1 sm:mb-2 line-clamp-1">Coste</p>
                <p className={`text-lg sm:text-xl lg:text-2xl font-bold ${theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'}`}>{results.cost.toFixed(2)} <span className="text-xs sm:text-sm font-medium text-slate-500">€</span></p>
              </div>
              <div className={`p-4 sm:p-6 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                <p className="text-slate-500 text-[9px] sm:text-[10px] font-bold uppercase mb-1 sm:mb-2 line-clamp-1">Listo a las</p>
                <p className={`text-lg sm:text-xl lg:text-2xl font-bold flex items-baseline gap-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  {results.readyTime}
                  {results.daysAdded > 0 && <span className="text-[10px] font-bold text-cyan-500 uppercase tracking-widest ml-1">+{results.daysAdded}d</span>}
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      <footer className={`mt-8 pt-6 border-t flex flex-col sm:flex-row justify-between text-[10px] font-bold uppercase tracking-wider gap-4 ${theme === 'dark' ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-400'}`}>
        <div>Estado del sistema: Calculando en tiempo real</div>
        <div className="flex gap-4 sm:gap-6">
          <span>Sesión: EV-{Math.floor(Date.now() / 1000).toString().slice(-4)}-X</span>
          <span>Precisión: Estándar</span>
        </div>
      </footer>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`border rounded-2xl w-full max-w-sm p-6 shadow-2xl ${theme === 'dark' ? 'bg-[#0A0E17] border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Ajustes</h2>
              <button onClick={() => setIsSettingsOpen(false)} className={`transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}>
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-6">
              {/* Theme Toggle */}
              <div className={`flex items-center justify-between pb-4 border-b ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                <div className="flex flex-col">
                  <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Tema Visual</span>
                  <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Oscuro / Claro</span>
                </div>
                <button 
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className={`w-12 h-6 rounded-full transition-colors relative flex items-center ${theme === 'dark' ? 'bg-cyan-500' : 'bg-slate-300'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform absolute ${theme === 'dark' ? 'translate-x-7' : 'translate-x-1 shadow-sm'}`} />
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-3 tracking-wider">Precio de la Luz (€/kWh)</label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    value={electricityPrice}
                    onChange={(e) => setElectricityPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full border rounded-xl px-4 py-4 text-xl font-semibold focus:outline-none focus:border-cyan-500 transition-colors shadow-inner ${theme === 'dark' ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                    placeholder="0.15"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">€</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button 
                  onClick={() => setIncludeTaxes(!includeTaxes)}
                  className={`w-12 h-6 rounded-full transition-colors relative flex items-center ${includeTaxes ? 'bg-cyan-500' : (theme === 'dark' ? 'bg-slate-700' : 'bg-slate-300')}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform absolute ${includeTaxes ? 'translate-x-7' : 'translate-x-1 shadow-sm'}`} />
                </button>
                <div className="flex flex-col">
                  <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Impuestos España</span>
                  <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>IVA 21% + IEE 5.113%</span>
                </div>
              </div>
            </div>
            <button onClick={() => setIsSettingsOpen(false)} className={`mt-8 w-full py-4 font-bold rounded-xl transition-all text-lg shadow-[0_0_20px_rgba(6,182,212,0.3)] ${theme === 'dark' ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400' : 'bg-cyan-500 text-white hover:bg-cyan-600'}`}>
              Guardar y Calcular
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
