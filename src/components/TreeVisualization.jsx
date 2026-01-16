// components/TreeVisualization.jsx

import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { statusColors } from '../pages/Dashboard';

const TreeVisualization = ({ trees = [] }) => {
  const [d3Loaded, setD3Loaded] = useState(false);
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [selectedSite, setSelectedSite] = useState('');
  const [siteNames, setSiteNames] = useState([]);
  const [mapInstance, setMapInstance] = useState(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    // Dynamically load D3.js and Leaflet libraries
    const loadScript = (src, id) => {
      if (!document.getElementById(id)) {
        const script = document.createElement('script');
        script.src = src;
        script.id = id;
        document.head.appendChild(script);
        return new Promise((resolve) => (script.onload = resolve));
      }
      return Promise.resolve();
    };

    const loadStylesheet = (href, id) => {
      if (!document.getElementById(id)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        link.id = id;
        document.head.appendChild(link);
      }
    };

    const loadLibraries = async () => {
      loadStylesheet('https://unpkg.com/leaflet@1.7.1/dist/leaflet.css', 'leaflet-css');
      await loadScript('https://unpkg.com/leaflet@1.7.1/dist/leaflet.js', 'leaflet-script');
      setLeafletLoaded(true);
      if (window.L) {
        delete window.L.Icon.Default.prototype._getIconUrl;
        window.L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
          iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
        });
      }

      await loadScript('https://d3js.org/d3.v7.min.js', 'd3-script');
      setD3Loaded(true);
    };

    loadLibraries();
  }, []);

  useEffect(() => {
    if (!leafletLoaded || mapInstance) return;

    if (mapRef.current) {
      const map = window.L.map(mapRef.current, { center: [0, 0], zoom: 2 });
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      setMapInstance(map);
    }
  }, [leafletLoaded, mapInstance]);

  useEffect(() => {
    if (trees.length > 0) {
      const uniqueSites = [...new Set(trees.map((tree) => tree.site_name))];
      setSiteNames(uniqueSites);
      if (uniqueSites.length > 0 && !selectedSite) {
        setSelectedSite(uniqueSites[0]);
      }
    }
  }, [trees, selectedSite]);

  const handleSiteChange = (event) => {
    setSelectedSite(event.target.value);
  };

  const filteredTrees = selectedSite ? trees.filter((tree) => tree.site_name === selectedSite) : trees;

  useEffect(() => {
    if (!mapInstance) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    if (filteredTrees.length > 0) {
      filteredTrees.forEach((tree) => {
        const iconHtml = `<div style="background-color: ${statusColors[tree.status] || '#4a7c59'}; width: 1.5rem; height: 1.5rem; display: block; left: -0.75rem; top: -0.75rem; position: relative; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 5px rgba(0,0,0,0.5);"></div>`;
        const customIcon = window.L.divIcon({
          className: 'custom-marker-icon',
          html: iconHtml,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = window.L.marker([tree.gps_lat, tree.gps_long], { icon: customIcon }).addTo(mapInstance);
        marker.bindPopup(`
          <div style="font-family: sans-serif; min-width: 150px;">
            <strong>Species:</strong> ${tree.species}<br/>
            <strong>Status:</strong> <span style="color: ${statusColors[tree.status] || '#4a7c59'}; font-weight: bold;">${tree.status}</span><br/>
            <strong>QR Code:</strong> ${tree.qr_code}
          </div>
        `);
        markersRef.current.push(marker);
      });

      const latlngs = filteredTrees.map((tree) => [tree.gps_lat, tree.gps_long]);
      if (latlngs.length > 0) {
        mapInstance.fitBounds(latlngs, { padding: [50, 50] });
      }
    }
  }, [mapInstance, filteredTrees]);

  useEffect(() => {
    if (!d3Loaded || trees.length === 0) return;

    const chartIds = ['treeStatusChart', 'speciesChart'];
    chartIds.forEach((id) => window.d3.select(`#${id} svg`).remove());

    const statusCounts = trees.reduce((acc, tree) => {
      acc[tree.status] = (acc[tree.status] || 0) + 1;
      return acc;
    }, {});

    const speciesCounts = trees.reduce((acc, tree) => {
      acc[tree.species] = (acc[tree.species] || 0) + 1;
      return acc;
    }, {});

    const chartConfig = (id, data, title, isPie) => {
      const container = document.getElementById(id);
      if (!container) return;

      const svgWidth = container.clientWidth;
      const svgHeight = container.clientHeight;

      if (Object.keys(data).length > 0) {
        container.innerHTML = '';
        const svg = window.d3.select(`#${id}`).append('svg').attr('width', svgWidth).attr('height', svgHeight);

        if (isPie) {
          const radius = Math.min(svgWidth, svgHeight) / 2 - 20;
          const g = svg.append('g').attr('transform', `translate(${svgWidth / 2},${svgHeight / 2})`);
          const color = window.d3.scaleOrdinal(window.d3.schemeCategory10);
          const pie = window.d3.pie().value((d) => d[1]);
          const arc = window.d3.arc().innerRadius(0).outerRadius(radius);
          const dataReady = pie(Object.entries(data));

          g.selectAll('slices')
            .data(dataReady)
            .enter()
            .append('path')
            .attr('d', arc)
            .attr('fill', (d) => color(d.data[0]))
            .attr('stroke', '#ffffff')
            .style('stroke-width', '2px')
            .style('opacity', 0.8);

          g.selectAll('slices')
            .data(dataReady)
            .enter()
            .append('text')
            .text((d) => `${d.data[0]} (${d.data[1]})`)
            .attr('transform', (d) => `translate(${arc.centroid(d)})`)
            .style('text-anchor', 'middle')
            .style('font-size', '12px')
            .style('fill', '#2c3e50');
        } else {
          const margin = { top: 20, right: 20, bottom: 30, left: 40 };
          const chartWidth = svgWidth - margin.left - margin.right;
          const chartHeight = svgHeight - margin.top - margin.bottom;

          const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

          const x = window.d3.scaleBand().range([0, chartWidth]).padding(0.1).domain(Object.keys(data));

          const y = window.d3.scaleLinear().range([chartHeight, 0]).domain([0, window.d3.max(Object.values(data))]);

          g.append('g').attr('transform', `translate(0,${chartHeight})`).call(window.d3.axisBottom(x));

          g.append('g').call(window.d3.axisLeft(y));

          g.selectAll('.bar')
            .data(Object.entries(data))
            .enter()
            .append('rect')
            .attr('class', 'bar')
            .attr('x', (d) => x(d[0]))
            .attr('y', (d) => y(d[1]))
            .attr('width', x.bandwidth())
            .attr('height', (d) => chartHeight - y(d[1]))
            .attr('fill', '#4a7c59')
            .attr('rx', 4)
            .attr('ry', 4);
        }
      } else {
        container.innerHTML = `<p class="text-center text-gray-500">No ${title} data available.</p>`;
      }
    };

    chartConfig('treeStatusChart', statusCounts, 'Tree Status', false);
    chartConfig('speciesChart', speciesCounts, 'Species Distribution', true);
  }, [d3Loaded, trees]);

  const statusCounts = trees.reduce((acc, tree) => {
    acc[tree.status] = (acc[tree.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header Banner */}
      <Card
        sx={{
          p: 4,
          mb: 4,
          background: 'linear-gradient(to right, #4a7c59, #3a6a49)',
          color: '#fff',
          borderRadius: 2,
          boxShadow: 6,
        }}
      >
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          Forest Guardian Dashboard
        </Typography>
        <Typography variant="h6" component="p" sx={{ opacity: 0.9 }}>
          Comprehensive overview of all registered trees in the monitoring system
        </Typography>
      </Card>

      {/* Statistics Cards */}
      <Grid container spacing={4} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              p: 3,
              boxShadow: 3,
              textAlign: 'center',
              background: 'linear-gradient(to bottom, #ffffff, #f8f9fa)',
              border: '1px solid #e0e0e0',
            }}
          >
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#4a7c59' }}>
              {trees.length}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Total Trees
            </Typography>
          </Card>
        </Grid>
        {Object.entries(statusCounts).map(([status, count]) => (
          <Grid item xs={12} sm={6} md={3} key={status}>
            <Card
              sx={{
                p: 3,
                boxShadow: 3,
                textAlign: 'center',
                background: 'linear-gradient(to bottom, #ffffff, #f8f9fa)',
                border: '1px solid #e0e0e0',
              }}
            >
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: statusColors[status] || '#4a7c59' }}>
                {count}
              </Typography>
              <Chip
                label={status}
                sx={{
                  mt: 1,
                  textTransform: 'uppercase',
                  fontWeight: 'bold',
                  backgroundColor: statusColors[status] || '#4a7c59',
                  color: 'white',
                }}
              />
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Map and Charts Section */}
      <Grid container spacing={4}>
        <Grid item xs={12} md={7}>
          <Card
            sx={{
              p: 3,
              boxShadow: 3,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5" component="h2" gutterBottom>
                  Tree Locations
                </Typography>
                <FormControl sx={{ minWidth: 120 }}>
                  <InputLabel id="site-select-label">Site</InputLabel>
                  <Select
                    labelId="site-select-label"
                    value={selectedSite}
                    label="Site"
                    onChange={handleSiteChange}
                    size="small"
                  >
                    {siteNames.map((site) => (
                      <MenuItem key={site} value={site}>
                        {site}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              {filteredTrees.length > 0 ? (
                <Box ref={mapRef} sx={{ width: '100%', flexGrow: 1, minHeight: 500 }} />
              ) : (
                <Box
                  sx={{
                    width: '100%',
                    flexGrow: 1,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: 500,
                  }}
                >
                  <Typography variant="body1" color="text.secondary">
                    No tree data available for this site.
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Card sx={{ p: 3, boxShadow: 3, height: '100%' }}>
                <CardContent>
                  <Typography variant="h5" component="h2" gutterBottom>
                    Tree Status Distribution
                  </Typography>
                  <Box id="treeStatusChart" sx={{ width: '100%', height: 320 }} />
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12}>
              <Card sx={{ p: 3, boxShadow: 3, height: '100%' }}>
                <CardContent>
                  <Typography variant="h5" component="h2" gutterBottom>
                    Species Distribution
                  </Typography>
                  <Box id="speciesChart" sx={{ width: '100%', height: 320 }} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TreeVisualization;