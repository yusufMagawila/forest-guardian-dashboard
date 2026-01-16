import React, { useMemo, useRef } from 'react';
import { 
  Box, Typography, Card, Grid, LinearProgress, Avatar, 
  Divider, Button, Paper 
} from '@mui/material';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, 
  ResponsiveContainer
} from 'recharts';
import { 
  TrendingUp, Group, WorkspacePremium, 
  Download, LocationOn, Park, Nature 
} from '@mui/icons-material';

// Real-world PDF Export Libraries
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

import { statusColors } from '../pages/Dashboard';

const WorkerPerformance = ({ trees = [] }) => {
  const reportRef = useRef();

  // 1. DATA PROCESSING (Optimized for performance)
  const { workerStats, siteStats, globalMetrics } = useMemo(() => {
    const workers = {};
    const sites = {};

    trees.forEach((tree) => {
      const wId = tree.worker_id || 'unassigned';
      const wName = tree.User?.name || 'Unknown Worker';
      
      if (!workers[wId]) {
        workers[wId] = { id: wId, name: wName, total: 0, planted: 0, growing: 0, harvested: 0, deceased: 0 };
      }
      workers[wId].total++;
      if (workers[wId].hasOwnProperty(tree.status)) {
        workers[wId][tree.status]++;
      }

      const sName = tree.site_name || 'General Site';
      if (!sites[sName]) {
        sites[sName] = { name: sName, total: 0, success: 0 };
      }
      sites[sName].total++;
      if (['planted', 'growing', 'harvested'].includes(tree.status)) {
        sites[sName].success++;
      }
    });

    const processedWorkers = Object.values(workers).map(w => ({
      ...w,
      survivalRate: Math.round(((w.growing + w.harvested) / (w.total || 1)) * 100),
    })).sort((a, b) => b.total - a.total);

    const processedSites = Object.values(sites).map(s => ({
      ...s,
      healthScore: Math.round((s.success / s.total) * 100)
    }));

    return { 
      workerStats: processedWorkers, 
      siteStats: processedSites,
      globalMetrics: {
        avgSurvival: Math.round(processedWorkers.reduce((a, b) => a + b.survivalRate, 0) / (processedWorkers.length || 1)),
        activeWorkers: processedWorkers.length
      }
    };
  }, [trees]);

  // 2. REAL-WORLD PDF EXPORT LOGIC
  const downloadPDF = async () => {
    const element = reportRef.current;
    const canvas = await html2canvas(element, { scale: 2 });
    const data = canvas.toDataURL('image/png');

    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProperties = pdf.getImageProperties(data);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProperties.height * pdfWidth) / imgProperties.width;

    pdf.addImage(data, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Worker_Performance_Report_${new Date().toLocaleDateString()}.pdf`);
  };

  if (!trees.length) return <Typography sx={{ p: 4 }}>Loading tree analytics...</Typography>;

  return (
    <Box sx={{ mt: 2, p: 3 }}>
      {/* HEADER AREA */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1b5e20' }}>Performance Dashboard</Typography>
          <Typography variant="body1" color="text.secondary">Real-time worker efficiency and site health metrics.</Typography>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<Download />} 
          onClick={downloadPDF}
          sx={{ borderRadius: 2, bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' } }}
        >
          Download PDF Report
        </Button>
      </Box>

      {/* WRAPPER FOR PDF EXPORT */}
      <Box ref={reportRef} sx={{ bgcolor: '#fdfdfd', p: 1 }}>
        
        {/* SECTION 1: KPI CARDS */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={0} sx={{ p: 2, bgcolor: '#e8f5e9', border: '1px solid #c8e6c9', borderRadius: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: '#2e7d32', mr: 2 }}><WorkspacePremium /></Avatar>
                <Box>
                  <Typography variant="caption" color="textSecondary">Top Worker</Typography>
                  <Typography variant="h6" noWrap>{workerStats[0]?.name}</Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid #eee', borderRadius: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: '#0288d1', mr: 2 }}><TrendingUp /></Avatar>
                <Box>
                  <Typography variant="caption" color="textSecondary">Avg Survival</Typography>
                  <Typography variant="h6">{globalMetrics.avgSurvival}%</Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid #eee', borderRadius: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: '#9c27b0', mr: 2 }}><Group /></Avatar>
                <Box>
                  <Typography variant="caption" color="textSecondary">Total Crew</Typography>
                  <Typography variant="h6">{globalMetrics.activeWorkers}</Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid #eee', borderRadius: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: '#ed6c02', mr: 2 }}><Nature /></Avatar>
                <Box>
                  <Typography variant="caption" color="textSecondary">Sites Tracked</Typography>
                  <Typography variant="h6">{siteStats.length}</Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        <Grid container spacing={4}>
          {/* BAR CHART */}
          <Grid item xs={12} lg={8}>
            <Card sx={{ p: 3, borderRadius: 4, height: 450, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>Tree Status by Worker</Typography>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={workerStats} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f5f5f5' }} contentStyle={{ borderRadius: '12px', border: 'none' }} />
                  <Legend verticalAlign="top" align="right" iconType="circle" />
                  <Bar dataKey="planted" stackId="a" fill={statusColors.planted} barSize={30} />
                  <Bar dataKey="growing" stackId="a" fill={statusColors.growing} />
                  <Bar dataKey="harvested" stackId="a" fill={statusColors.harvested} />
                  <Bar dataKey="deceased" stackId="a" fill={statusColors.deceased} radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Grid>

          {/* SURVIVAL PROGRESS */}
          <Grid item xs={12} lg={4}>
            <Card sx={{ p: 3, borderRadius: 4, height: 450, overflowY: 'auto' }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>Success Leaderboard</Typography>
              <Divider sx={{ mb: 2 }} />
              {workerStats.map((worker) => (
                <Box key={worker.id} sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2" fontWeight={600}>{worker.name}</Typography>
                    <Typography variant="body2" color="success.main">{worker.survivalRate}%</Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={worker.survivalRate} 
                    sx={{ height: 6, borderRadius: 3, bgcolor: '#f0f0f0', '& .MuiLinearProgress-bar': { bgcolor: '#2e7d32' }}} 
                  />
                </Box>
              ))}
            </Card>
          </Grid>

          {/* SITE CARDS */}
          <Grid item xs={12}>
            <Typography variant="h5" sx={{ mt: 2, mb: 3, fontWeight: 700 }}>Environmental Site Health</Typography>
            <Grid container spacing={3}>
              {siteStats.map((site) => (
                <Grid item xs={12} md={4} key={site.name}>
                  <Card sx={{ p: 3, borderRadius: 4, borderLeft: `6px solid ${site.healthScore > 70 ? '#2e7d32' : '#ffa000'}` }}>
                    <Typography variant="overline" color="textSecondary">Site Name</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>{site.name}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 2 }}>
                      <Typography variant="h4" color="primary.main">{site.healthScore}%</Typography>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="h6">{site.total}</Typography>
                        <Typography variant="caption">Trees</Typography>
                      </Box>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default WorkerPerformance;