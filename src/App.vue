<template>
  <div class="relative w-full h-screen overflow-hidden text-white font-mono selection:bg-cyber-pink selection:text-white">
    <!-- 背景 3D 城市 -->
    <City3D class="absolute inset-0 z-0" />

    <!-- 覆盖层 UI -->
    <div class="relative z-10 w-full h-full flex flex-col p-4 pointer-events-none">
      
      <!-- 顶部 Header (优化版) -->
      <header class="relative h-20 mb-6 flex justify-between items-start pointer-events-auto select-none">
        
        <!-- 左侧装饰与信息 -->
        <div class="flex-1 h-full flex items-center pl-4 bg-gradient-to-r from-cyber-dark to-transparent relative">
          <!-- 装饰线 -->
          <div class="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-blue to-transparent"></div>
          <div class="absolute top-2 left-2 w-2 h-2 bg-cyber-blue animate-ping"></div>
          
          <div class="flex flex-col gap-1 z-10">
            <div class="flex items-center gap-2 text-cyber-blue/80 text-xs font-bold tracking-widest">
              <span>SYS_ONLINE</span>
              <span class="w-1 h-1 bg-cyber-blue rounded-full"></span>
              <span>DATA_STREAM</span>
            </div>
            <div class="text-white/60 text-sm font-mono flex items-center gap-2">
              <span class="text-cyber-green">●</span> 
              气象: 晴 / {{ airQuality.temp }}°C / 湿度 {{ airQuality.humidity }}%
            </div>
          </div>
        </div>

        <!-- 中间标题 (梯形结构) -->
        <div class="relative w-[40%] h-full mx-4 flex justify-center items-start">
          <!-- 背景图形 (倒梯形) -->
          <div class="absolute inset-0 bg-cyber-dark/90 border-b-2 border-x border-cyber-blue/50 transform -skew-x-12 shadow-[0_0_20px_rgba(0,243,255,0.2)] z-0"></div>
          
          <!-- 标题内容 -->
          <div class="relative z-10 flex flex-col items-center mt-2">
             <h1 class="text-4xl font-bold tracking-[0.3em] text-transparent bg-clip-text bg-gradient-to-b from-white to-cyber-blue drop-shadow-[0_0_5px_rgba(0,243,255,0.8)]">
               城市综合治理指挥舱
             </h1>
             <div class="w-full flex justify-between px-8 mt-1 opacity-50">
               <span class="h-1 w-8 bg-cyber-blue"></span>
               <span class="text-[10px] tracking-[0.5em] text-cyber-blue">INTELLIGENT COMMAND CENTER</span>
               <span class="h-1 w-8 bg-cyber-blue"></span>
             </div>
          </div>
        </div>

        <!-- 右侧时间与状态 -->
        <div class="flex-1 h-full flex flex-col items-end justify-center pr-4 bg-gradient-to-l from-cyber-dark to-transparent relative text-right">
          <!-- 装饰线 -->
          <div class="absolute bottom-0 right-0 w-full h-[2px] bg-gradient-to-l from-cyber-blue to-transparent"></div>
          
          <div class="flex flex-col z-10">
            <div class="text-3xl font-bold text-white font-mono tracking-widest leading-none mb-1">
              {{ time.split(' ')[1] }}
            </div>
            <div class="text-sm text-cyber-blue/60 font-mono">
              {{ time.split(' ')[0] }} | WEEK {{ new Date().getDay() }}
            </div>
          </div>
        </div>
      </header>

      <!-- 主要内容网格 -->
      <div class="flex-1 grid grid-cols-12 gap-6 min-h-0">
        
        <!-- 左侧面板 -->
        <aside class="col-span-3 flex flex-col gap-6 pointer-events-auto min-h-0">
          <!-- 卡片 1: 实时交通 -->
          <div class="bg-cyber-dark border border-cyber-blue/30 p-4 rounded-lg backdrop-blur-sm shadow-[0_0_15px_rgba(0,243,255,0.1)] h-[35%]">
            <LineChart 
              title="主干路网通行效率" 
              :labels="trafficData.hours" 
              :data="trafficData.flow" 
              color="#00f3ff" 
            />
          </div>
          
          <!-- 卡片 2: 城市核心指标 -->
          <div class="bg-cyber-dark border border-cyber-pink/30 p-4 rounded-lg backdrop-blur-sm shadow-[0_0_15px_rgba(255,0,255,0.1)] flex-1 flex flex-col">
             <h3 class="text-cyber-pink text-center mb-4 text-lg border-b border-cyber-pink/30 pb-2">城市生命体征</h3>
             <div class="space-y-6 flex-1 flex flex-col justify-center">
               <div class="flex justify-between items-center group">
                 <span class="text-gray-400 group-hover:text-white transition">实有人口 (Live)</span>
                 <span class="text-2xl font-bold font-mono">{{ cityStats.population.toLocaleString() }}</span>
               </div>
               <div class="flex justify-between items-center group">
                 <span class="text-gray-400 group-hover:text-white transition">枢纽吞吐量</span>
                 <span class="text-xl font-bold text-cyber-green font-mono">{{ cityStats.trafficFlow }} /h</span>
               </div>
               <div class="flex justify-between items-center group">
                 <span class="text-gray-400 group-hover:text-white transition">治安防控指数</span>
                 <div class="flex items-center gap-2">
                    <div class="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div class="h-full bg-cyber-blue transition-all duration-1000" :style="{width: cityStats.safetyScore + '%'}"></div>
                    </div>
                    <span class="text-xl font-bold text-cyber-blue font-mono">{{ cityStats.safetyScore }}</span>
                 </div>
               </div>
             </div>
          </div>
          
           <!-- 卡片 3: 能源雷达 -->
           <div class="bg-cyber-dark border border-cyber-green/30 p-2 rounded-lg backdrop-blur-sm h-[30%]">
             <RadarChart 
               title="能源供给态势"
               :indicators="energyData.indicators"
               :data="energyData.values"
               color="#00ff9d"
             />
           </div>
        </aside>

        <!-- 中间面板 (地图区) -->
        <main class="col-span-6 flex flex-col justify-between py-4 pointer-events-none min-h-0">
           <!-- 顶部大数字 -->
           <div class="flex justify-center gap-12 mt-4 pointer-events-auto">
              <div class="text-center">
                 <div class="text-cyber-blue text-sm mb-1 tracking-widest uppercase">城市大脑实时算力</div>
                 <div class="text-5xl font-bold font-mono text-white drop-shadow-[0_0_10px_rgba(0,243,255,0.8)] flex items-baseline justify-center gap-2">
                    <span class="text-cyber-blue">{{ computingPower.toFixed(2) }}</span>
                    <span class="text-lg text-gray-400">PFLOPS</span>
                 </div>
                 <!-- 算力负载条 -->
                 <div class="w-48 h-1 bg-gray-800 mt-2 mx-auto rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-cyber-blue to-cyber-pink transition-all duration-1000" :style="{width: (computingPower / 1.5) + '%'}"></div>
                 </div>
              </div>
           </div>

           <!-- 底部状态栏 -->
           <div class="flex justify-center gap-8 text-center pb-8">
             <div class="bg-black/60 border border-cyber-green/50 px-8 py-4 rounded backdrop-blur-md transform hover:scale-105 transition duration-300 pointer-events-auto">
               <div class="text-cyber-green text-sm mb-1">清洁能源占比</div>
               <div class="text-4xl font-bold font-mono">{{ cityStats.energyUsage.toFixed(1) }} %</div>
             </div>
             <div class="bg-black/60 border border-cyber-blue/50 px-8 py-4 rounded backdrop-blur-md transform hover:scale-105 transition duration-300 pointer-events-auto">
               <div class="text-cyber-blue text-sm mb-1">全域感知节点</div>
               <div class="text-4xl font-bold font-mono">2,842 <span class="text-sm text-gray-400">个</span></div>
             </div>
           </div>
        </main>

        <!-- 右侧面板 -->
        <aside class="col-span-3 flex flex-col gap-6 pointer-events-auto min-h-0">
          <!-- 卡片 4: 实时报警 -->
          <div class="bg-cyber-dark border border-red-500/30 p-4 rounded-lg backdrop-blur-sm shadow-[0_0_15px_rgba(255,0,0,0.1)] h-[40%] flex flex-col">
            <h3 class="text-red-400 text-center mb-4 text-lg border-b border-red-500/30 pb-2 flex items-center justify-center gap-2">
              <span class="inline-block w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
              突发事件预警
            </h3>
            <div class="flex-1 overflow-hidden relative">
               <div class="absolute inset-0 overflow-y-auto custom-scrollbar pr-2 space-y-2">
                 <div v-for="(alarm, i) in alarmList" :key="i" class="flex items-center gap-3 bg-red-500/10 p-2 rounded border-l-2 border-red-500 animate-fadeIn">
                    <div class="text-xs text-red-300 w-16">{{ alarm.time }}</div>
                    <div class="flex-1">
                      <div class="text-sm font-bold text-white">{{ alarm.type }}</div>
                      <div class="text-xs text-gray-400">{{ alarm.location }}</div>
                    </div>
                    <div class="text-xs px-2 py-1 rounded bg-red-500/20 text-red-300 border border-red-500/30">{{ alarm.level }}级</div>
                 </div>
               </div>
            </div>
          </div>

          <!-- 卡片 5: 设备状态 -->
          <div class="bg-cyber-dark border border-cyber-green/30 p-4 rounded-lg backdrop-blur-sm shadow-[0_0_15px_rgba(0,255,157,0.1)] flex-1 overflow-hidden flex flex-col">
            <h3 class="text-cyber-green text-center mb-4 text-lg border-b border-cyber-green/30 pb-2">物联感知网络</h3>
            <div class="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              <div v-for="(device, i) in deviceStatus" :key="i" class="flex justify-between items-center bg-white/5 p-2 rounded hover:bg-white/10 transition cursor-pointer group">
                <div class="flex items-center gap-2">
                  <div class="w-1.5 h-1.5 rounded-full" :class="device.status === '在线' ? 'bg-cyber-green shadow-[0_0_5px_#00ff9d]' : 'bg-red-500'"></div>
                  <span class="text-sm group-hover:text-cyber-blue transition">{{ device.name }}</span>
                </div>
                <span :class="{'text-cyber-green': device.status === '在线', 'text-red-500': device.status !== '在线'}" class="text-xs border px-2 py-0.5 rounded border-current opacity-80">
                  {{ device.status }}
                </span>
              </div>
            </div>
          </div>

          <!-- 卡片 6: 环境监测 -->
           <div class="bg-cyber-dark border border-cyber-blue/30 p-4 rounded-lg backdrop-blur-sm shadow-[0_0_15px_rgba(0,243,255,0.1)] h-1/4 flex flex-col justify-center items-center">
             <div class="flex w-full justify-between px-4 items-center mb-2">
                <span class="text-gray-400 text-sm">生态环境态势</span>
                <span class="text-cyber-green font-bold">优 (Level I)</span>
             </div>
             <div class="grid grid-cols-3 gap-4 w-full text-center">
               <div class="bg-white/5 rounded p-2">
                 <div class="text-xl font-bold text-cyber-blue">{{ airQuality.temp }}°</div>
                 <div class="text-[10px] text-gray-500">温度</div>
               </div>
               <div class="bg-white/5 rounded p-2">
                 <div class="text-xl font-bold text-cyber-pink">{{ airQuality.pm25 }}</div>
                 <div class="text-[10px] text-gray-500">PM2.5</div>
               </div>
               <div class="bg-white/5 rounded p-2">
                 <div class="text-xl font-bold text-cyber-green">{{ airQuality.humidity }}%</div>
                 <div class="text-[10px] text-gray-500">湿度</div>
               </div>
             </div>
          </div>
        </aside>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import City3D from './components/City3D.vue';
import LineChart from './components/LineChart.vue';
import RadarChart from './components/RadarChart.vue';
import { cityStats, trafficData, deviceStatus, airQuality, alarmList, energyData } from './data/mock';
import { useNow, useDateFormat } from '@vueuse/core';

const time = useDateFormat(useNow(), 'YYYY-MM-DD HH:mm:ss');
const computingPower = ref(128.5);

setInterval(() => {
  // 模拟算力波动
  const change = (Math.random() - 0.5) * 2;
  computingPower.value = Math.max(100, Math.min(150, computingPower.value + change));
}, 1000);

// 补充更多设备数据以演示滚动
for(let i=0; i<8; i++) {
  deviceStatus.push({ name: `西区监控节点-${100+i}`, status: '在线', lat: 0, lon: 0, type: 'camera' })
}

</script>

<style>
/* 自定义滚动条 */
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(0,0,0,0.3);
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #00f3ff;
  border-radius: 2px;
}

/* 简单的淡入动画 */
@keyframes fadeIn {
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: translateX(0); }
}
.animate-fadeIn {
  animation: fadeIn 0.5s ease-out forwards;
}
</style>