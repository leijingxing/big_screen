<template>
  <div ref="chartRef" class="w-full h-full"></div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import * as echarts from 'echarts';

const props = defineProps<{
  title: string;
  indicators: { name: string; max: number }[];
  data: number[];
  color: string;
}>();

const chartRef = ref<HTMLElement | null>(null);
let chartInstance: echarts.ECharts | null = null;

const initChart = () => {
  if (!chartRef.value) return;
  
  chartInstance = echarts.init(chartRef.value);
  const option = {
    title: {
      text: props.title,
      textStyle: { color: '#fff', fontSize: 14 },
      left: 'center',
      top: 10
    },
    tooltip: {},
    radar: {
      indicator: props.indicators,
      shape: 'circle',
      splitNumber: 4,
      axisName: { color: '#00f3ff' },
      splitLine: {
        lineStyle: {
          color: [
            'rgba(0, 243, 255, 0.1)', 'rgba(0, 243, 255, 0.2)',
            'rgba(0, 243, 255, 0.4)', 'rgba(0, 243, 255, 0.6)'
          ].reverse()
        }
      },
      splitArea: { show: false },
      axisLine: { lineStyle: { color: 'rgba(0, 243, 255, 0.5)' } }
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: props.data,
            name: props.title,
            itemStyle: { color: props.color },
            areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{offset: 0, color: props.color}, {offset: 1, color: 'transparent'}]) },
            lineStyle: { width: 2 }
          }
        ]
      }
    ]
  };
  chartInstance.setOption(option);
};

watch(() => props.data, () => {
  chartInstance?.setOption({
    series: [{ data: [{ value: props.data }] }]
  });
}, { deep: true });

onMounted(() => {
  initChart();
  window.addEventListener('resize', () => chartInstance?.resize());
});
</script>
