// src/data/mock.ts
import { ref } from 'vue';

export const cityStats = ref({
  population: 1258400,
  energyUsage: 85, // percentage
  trafficFlow: 4502,
  safetyScore: 98
});

export const trafficData = {
  hours: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
  flow: [120, 80, 450, 320, 580, 410]
};

export const deviceStatus = [
  { name: '中央大道-CCTV-01', status: '在线', lat: 10, lon: 20, type: 'camera' },
  { name: '科技园-传感器-A', status: '告警', lat: -15, lon: 30, type: 'sensor' },
  { name: '东区电网-X节点', status: '在线', lat: 5, lon: -10, type: 'grid' },
  { name: '滨海路-水位监测', status: '在线', lat: 12, lon: 5, type: 'sensor' },
  { name: '北站-人流监控', status: '离线', lat: -5, lon: -20, type: 'camera' },
];

export const alarmList = ref([
  { time: '10:23:45', location: '科技园B区', type: '温度异常', level: '高' },
  { time: '10:21:12', location: '十字街口', type: '违章停车', level: '低' },
  { time: '10:15:30', location: '地下管廊', type: '压力预警', level: '中' },
]);

export const energyData = {
  indicators: [
    { name: '工业用电', max: 100 },
    { name: '居民用电', max: 100 },
    { name: '商业用电', max: 100 },
    { name: '市政设施', max: 100 },
    { name: '交通枢纽', max: 100 }
  ],
  values: [85, 45, 70, 30, 90]
};

export const airQuality = {
  pm25: 35,
  co2: 400,
  temp: 24,
  humidity: 65
};

// 模拟实时数据更新
setInterval(() => {
  // 交通流量波动
  cityStats.value.trafficFlow += Math.floor(Math.random() * 20) - 10;
  // 能源波动
  cityStats.value.energyUsage = Math.min(100, Math.max(0, cityStats.value.energyUsage + (Math.random() - 0.5)));
  
  // 随机插入报警                                                                                                              
  if (Math.random() > 0.95) {
     const types = ['入侵检测', '火灾预警', '车辆拥堵', '设备故障'];
     const locs = ['A区仓库', 'B座大楼', '主干道', '变电站'];
     const levels = ['高', '中', '低'];
     alarmList.value.unshift({
       time: new Date().toLocaleTimeString('zh-CN'),
       location: locs[Math.floor(Math.random()*locs.length)],
       type: types[Math.floor(Math.random()*types.length)],
       level: levels[Math.floor(Math.random()*levels.length)]
     });
     if(alarmList.value.length > 10) alarmList.value.pop();
  }
}, 2000);