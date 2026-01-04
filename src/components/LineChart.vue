<template>
  <div ref="chartRef" class="w-full h-full"></div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import * as echarts from 'echarts';

const props = defineProps<{
  title: string;
  data: number[];
  labels: string[];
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
      left: 'center'
    },
    tooltip: { trigger: 'axis' },
    grid: { top: 40, bottom: 20, left: 40, right: 20 },
    xAxis: {
      type: 'category',
      data: props.labels,
      axisLine: { lineStyle: { color: '#444' } },
      axisLabel: { color: '#aaa' }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#222' } },
      axisLabel: { color: '#aaa' }
    },
    series: [
      {
        data: props.data,
        type: 'line',
        smooth: true,
        itemStyle: { color: props.color },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: props.color },
            { offset: 1, color: 'transparent' }
          ])
        },
        lineStyle: {
            width: 3,
            shadowColor: props.color,
            shadowBlur: 10
        }
      }
    ]
  };
  chartInstance.setOption(option);
};

watch(() => props.data, () => {
  chartInstance?.setOption({
    series: [{ data: props.data }]
  });
}, { deep: true });

onMounted(() => {
  initChart();
  window.addEventListener('resize', () => chartInstance?.resize());
});
</script>
