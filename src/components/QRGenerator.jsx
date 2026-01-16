// components/QRGenerator.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  Paper,
  Button,
  Card,
  CardContent,
  Alert,
  Snackbar,
  CircularProgress,
  IconButton,
  Tooltip,
  Divider,
  Chip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Slider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Download,
  Print,
  Share,
  ContentCopy,
  Delete,
  Refresh,
  QrCode2,
  PictureAsPdf,
  GridView,
  Settings,
  Add,
  Remove,
  CheckCircle,
  Error as ErrorIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { QRCodeSVG } from 'qrcode.react';
import { v4 as uuidv4 } from 'uuid';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

const QRGenerator = () => {
  // State management
  const [siteName, setSiteName] = useState('');
  const [locationName, setLocationName] = useState('');
  const [numQRCodes, setNumQRCodes] = useState(1);
  const [generatedQRs, setGeneratedQRs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [selectedQRs, setSelectedQRs] = useState(new Set());
  
  // UI/UX states
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success', // 'success', 'error', 'info', 'warning'
  });
  
  // Settings states
  const [qrSettings, setQrSettings] = useState({
    size: 200,
    fgColor: '#000000',
    bgColor: '#ffffff',
    level: 'M', // L, M, Q, H
    includeMargin: true,
  });
  
  // Layout settings
  const [layout, setLayout] = useState({
    columns: 4,
    spacing: 3,
    showLabels: true,
    showID: true,
    showBorder: true,
  });
  
  // Dialog states
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const qrCodesRef = useRef(null);

  // Show snackbar notification
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  // Handle QR generation
  const handleGenerate = async () => {
    if (!siteName.trim() || !locationName.trim()) {
      showSnackbar('Please enter site and location names', 'error');
      return;
    }

    if (numQRCodes <= 0 || numQRCodes > 100) {
      showSnackbar('Please enter a valid number between 1 and 100', 'error');
      return;
    }

    setLoading(true);

    // Simulate async operation
    await new Promise(resolve => setTimeout(resolve, 500));

    const newQRs = Array.from({ length: numQRCodes }, (_, index) => {
      const qrId = uuidv4();
      const timestamp = new Date().toISOString();
      const qrData = JSON.stringify({
        id: qrId,
        siteName: siteName.trim(),
        locationName: locationName.trim(),
        timestamp,
        index: index + 1,
      });
      
      return {
        id: qrId,
        data: qrData,
        siteName: siteName.trim(),
        locationName: locationName.trim(),
        timestamp,
        index: index + 1,
        size: qrSettings.size,
        fgColor: qrSettings.fgColor,
        bgColor: qrSettings.bgColor,
      };
    });

    setGeneratedQRs(newQRs);
    setSelectedQRs(new Set());
    setLoading(false);
    showSnackbar(`Successfully generated ${numQRCodes} QR code(s)!`, 'success');
  };

  // Handle QR selection
  const toggleQRSelection = (qrId) => {
    const newSelected = new Set(selectedQRs);
    if (newSelected.has(qrId)) {
      newSelected.delete(qrId);
    } else {
      newSelected.add(qrId);
    }
    setSelectedQRs(newSelected);
  };

  // Select all/none
  const handleSelectAll = () => {
    if (selectedQRs.size === generatedQRs.length) {
      setSelectedQRs(new Set());
    } else {
      setSelectedQRs(new Set(generatedQRs.map(qr => qr.id)));
    }
  };

  // Delete selected QRs
  const handleDeleteSelected = () => {
    if (selectedQRs.size === 0) {
      showSnackbar('No QR codes selected', 'info');
      return;
    }

    const newQRs = generatedQRs.filter(qr => !selectedQRs.has(qr.id));
    setGeneratedQRs(newQRs);
    setSelectedQRs(new Set());
    showSnackbar(`Deleted ${selectedQRs.size} QR code(s)`, 'info');
  };

  // Copy QR data to clipboard
  const handleCopyQRData = (qrData) => {
    navigator.clipboard.writeText(qrData)
      .then(() => showSnackbar('QR data copied to clipboard!', 'success'))
      .catch(() => showSnackbar('Failed to copy data', 'error'));
  };

  // Share QR
  const handleShareQR = async (qr) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${qr.siteName} - ${qr.locationName}`,
          text: `QR Code for ${qr.siteName}, ${qr.locationName}`,
          url: window.location.href,
        });
        showSnackbar('QR code shared successfully!', 'success');
      } catch (error) {
        if (error.name !== 'AbortError') {
          showSnackbar('Failed to share QR code', 'error');
        }
      }
    } else {
      handleCopyQRData(qr.data);
    }
  };

  // Download single QR as PNG
  const handleDownloadSingleQR = async (qrElement) => {
    try {
      const canvas = await html2canvas(qrElement, { scale: 2 });
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `qr-${Date.now()}.png`;
      link.href = url;
      link.click();
      showSnackbar('QR code downloaded as PNG!', 'success');
    } catch (error) {
      showSnackbar('Failed to download QR code', 'error');
    }
  };

  // Download as PDF
  const handleDownloadPDF = async () => {
    if (generatedQRs.length === 0) {
      showSnackbar('No QR codes to export', 'error');
      return;
    }

    setExporting(true);

    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      
      const qrSize = 40; // mm
      const margin = 10;
      const qrsPerRow = Math.floor((pageWidth - 2 * margin) / (qrSize + 5));
      const qrsPerColumn = Math.floor((pageHeight - 2 * margin) / (qrSize + 20));
      const qrsPerPage = qrsPerRow * qrsPerColumn;

      let currentPage = 0;
      let qrCount = 0;

      // Add header to first page
      doc.setFontSize(16);
      doc.text(`QR Codes Report - ${siteName}`, pageWidth / 2, 15, { align: 'center' });
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleDateString()} | Total: ${generatedQRs.length} codes`, pageWidth / 2, 22, { align: 'center' });

      for (let i = 0; i < generatedQRs.length; i++) {
        if (qrCount >= qrsPerPage) {
          doc.addPage();
          currentPage++;
          qrCount = 0;
        }

        const qr = generatedQRs[i];
        const row = Math.floor(qrCount / qrsPerRow);
        const col = qrCount % qrsPerRow;
        
        const x = margin + col * (qrSize + 5);
        const y = margin + 30 + row * (qrSize + 20);

        // Create temporary element for canvas
        const tempDiv = document.createElement('div');
        tempDiv.style.width = `${qrSettings.size}px`;
        tempDiv.style.height = `${qrSettings.size}px`;
        tempDiv.innerHTML = `
          <div style="
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
          ">
            ${new XMLSerializer().serializeToString(
              new QRCodeSVG({
                value: qr.data,
                size: qrSettings.size,
                fgColor: qrSettings.fgColor,
                bgColor: qrSettings.bgColor,
                level: qrSettings.level,
                includeMargin: qrSettings.includeMargin,
              })._container
            )}
            <div style="text-align: center; margin-top: 10px; font-size: 8px;">
              <div>${qr.siteName}</div>
              <div>${qr.locationName}</div>
              <div>ID: ${qr.id.substring(0, 8)}</div>
            </div>
          </div>
        `;

        document.body.appendChild(tempDiv);
        const canvas = await html2canvas(tempDiv.firstChild, { scale: 2 });
        document.body.removeChild(tempDiv);

        const imgData = canvas.toDataURL('image/png');
        doc.addImage(imgData, 'PNG', x, y, qrSize, qrSize);
        
        // Add label below QR
        doc.setFontSize(6);
        doc.text(`${qr.siteName} - ${qr.locationName}`, x + qrSize / 2, y + qrSize + 4, { align: 'center' });
        doc.setFontSize(5);
        doc.text(`ID: ${qr.id.substring(0, 8)}`, x + qrSize / 2, y + qrSize + 8, { align: 'center' });

        qrCount++;
      }

      doc.save(`qr-codes-${siteName}-${Date.now()}.pdf`);
      showSnackbar('PDF exported successfully!', 'success');
    } catch (error) {
      console.error('PDF export error:', error);
      showSnackbar('Failed to export PDF', 'error');
    } finally {
      setExporting(false);
    }
  };

  // Reset form
  const handleReset = () => {
    setSiteName('');
    setLocationName('');
    setNumQRCodes(1);
    setGeneratedQRs([]);
    setSelectedQRs(new Set());
    showSnackbar('Form reset successfully', 'info');
  };

  // Update settings
  const updateQrSettings = (key, value) => {
    setQrSettings(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  // Render QR code item
  const renderQRItem = (qr) => {
    const isSelected = selectedQRs.has(qr.id);
    
    return (
      <Card
        key={qr.id}
        elevation={isSelected ? 6 : 2}
        sx={{
          position: 'relative',
          border: isSelected ? '2px solid' : '1px solid',
          borderColor: isSelected ? 'primary.main' : 'divider',
          transition: 'all 0.2s',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: 4,
          },
        }}
      >
        <CardContent sx={{ p: 2, textAlign: 'center' }}>
          {/* Selection checkbox */}
          <Box sx={{ position: 'absolute', top: 8, left: 8 }}>
            <Tooltip title={isSelected ? "Deselect" : "Select"}>
              <IconButton
                size="small"
                onClick={() => toggleQRSelection(qr.id)}
                sx={{
                  bgcolor: isSelected ? 'primary.main' : 'background.paper',
                  color: isSelected ? 'primary.contrastText' : 'text.secondary',
                  '&:hover': {
                    bgcolor: isSelected ? 'primary.dark' : 'action.hover',
                  },
                }}
              >
                {isSelected ? <CheckCircle fontSize="small" /> : <Add fontSize="small" />}
              </IconButton>
            </Tooltip>
          </Box>

          {/* QR Code Number */}
          <Chip
            label={`#${qr.index}`}
            size="small"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'primary.light',
              color: 'primary.contrastText',
              fontSize: '0.7rem',
            }}
          />

          {/* QR Code Display */}
          <Box
            ref={(el) => {
              if (el && !el.dataset.qrId) {
                el.dataset.qrId = qr.id;
              }
            }}
            sx={{
              p: 2,
              bgcolor: qrSettings.bgColor,
              borderRadius: 1,
              border: layout.showBorder ? '1px solid' : 'none',
              borderColor: 'divider',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 200,
            }}
          >
            <QRCodeSVG
              value={qr.data}
              size={qrSettings.size}
              fgColor={qrSettings.fgColor}
              bgColor={qrSettings.bgColor}
              level={qrSettings.level}
              includeMargin={qrSettings.includeMargin}
            />
          </Box>

          {/* QR Info */}
          {layout.showLabels && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle1" fontWeight="medium" noWrap>
                {qr.siteName}
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                {qr.locationName}
              </Typography>
              {layout.showID && (
                <Typography variant="caption" color="text.disabled" noWrap>
                  ID: {qr.id.substring(0, 8)}...
                </Typography>
              )}
              <Typography variant="caption" color="text.disabled" display="block">
                #{qr.index} • {new Date(qr.timestamp).toLocaleDateString()}
              </Typography>
            </Box>
          )}

          {/* Action Buttons */}
          <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: 'center' }}>
            <Tooltip title="Download as PNG">
              <IconButton
                size="small"
                onClick={() => {
                  const qrElement = document.querySelector(`[data-qr-id="${qr.id}"]`);
                  if (qrElement) handleDownloadSingleQR(qrElement);
                }}
              >
                <Download fontSize="small" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Copy QR Data">
              <IconButton size="small" onClick={() => handleCopyQRData(qr.data)}>
                <ContentCopy fontSize="small" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Share">
              <IconButton size="small" onClick={() => handleShareQR(qr)}>
                <Share fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto', p: { xs: 2, md: 4 } }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
          <QrCode2 sx={{ fontSize: 40, color: 'primary.main' }} />
          <Typography variant="h4" component="h1" fontWeight="bold" color="text.primary">
            QR Code Generator
          </Typography>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Generate, customize, and export QR codes for your sites and locations
        </Typography>
      </Box>

      {/* Main Content Grid */}
      <Grid container spacing={3}>
        {/* Left Panel - Controls */}
        <Grid item xs={12} lg={4}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2, height: '100%' }}>
            <Typography variant="h6" gutterBottom fontWeight="medium">
              <Settings sx={{ verticalAlign: 'middle', mr: 1 }} />
              Generation Settings
            </Typography>
            
            <Divider sx={{ my: 2 }} />

            {/* Input Fields */}
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Site Name"
                  placeholder="e.g., Ngong Forest"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  variant="outlined"
                  size="medium"
                  required
                  helperText="Enter the main site or project name"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Location Name"
                  placeholder="e.g., Section A, Gate 3"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  variant="outlined"
                  size="medium"
                  required
                  helperText="Specific location within the site"
                />
              </Grid>
              
              <Grid item xs={12}>
                <Typography gutterBottom variant="body2" color="text.secondary">
                  Number of QR Codes: {numQRCodes}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <IconButton
                    size="small"
                    onClick={() => setNumQRCodes(Math.max(1, numQRCodes - 1))}
                    disabled={numQRCodes <= 1}
                  >
                    <Remove />
                  </IconButton>
                  
                  <Slider
                    value={numQRCodes}
                    onChange={(e, value) => setNumQRCodes(value)}
                    min={1}
                    max={50}
                    step={1}
                    marks
                    valueLabelDisplay="auto"
                    sx={{ flex: 1 }}
                  />
                  
                  <IconButton
                    size="small"
                    onClick={() => setNumQRCodes(Math.min(100, numQRCodes + 1))}
                    disabled={numQRCodes >= 100}
                  >
                    <Add />
                  </IconButton>
                </Box>
              </Grid>
            </Grid>

            {/* QR Settings */}
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" gutterBottom fontWeight="medium">
                QR Code Settings
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Size"
                    type="number"
                    value={qrSettings.size}
                    onChange={(e) => updateQrSettings('size', parseInt(e.target.value))}
                    size="small"
                    inputProps={{ min: 50, max: 500 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Error Level</InputLabel>
                    <Select
                      value={qrSettings.level}
                      label="Error Level"
                      onChange={(e) => updateQrSettings('level', e.target.value)}
                    >
                      <MenuItem value="L">L (Low - 7%)</MenuItem>
                      <MenuItem value="M">M (Medium - 15%)</MenuItem>
                      <MenuItem value="Q">Q (Quartile - 25%)</MenuItem>
                      <MenuItem value="H">H (High - 30%)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Foreground Color"
                    type="color"
                    value={qrSettings.fgColor}
                    onChange={(e) => updateQrSettings('fgColor', e.target.value)}
                    size="small"
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Background Color"
                    type="color"
                    value={qrSettings.bgColor}
                    onChange={(e) => updateQrSettings('bgColor', e.target.value)}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={qrSettings.includeMargin}
                        onChange={(e) => updateQrSettings('includeMargin', e.target.checked)}
                      />
                    }
                    label="Include Margin"
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Action Buttons */}
            <Box sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Button
                fullWidth
                variant="contained"
                onClick={handleGenerate}
                disabled={loading || !siteName.trim() || !locationName.trim()}
                startIcon={loading ? <CircularProgress size={20} /> : <QrCode2 />}
                size="large"
              >
                {loading ? 'Generating...' : 'Generate QR Codes'}
              </Button>
              
              <Button
                fullWidth
                variant="outlined"
                onClick={handleReset}
                startIcon={<Refresh />}
                disabled={generatedQRs.length === 0}
              >
                Reset All
              </Button>
            </Box>

            {/* Stats */}
            {generatedQRs.length > 0 && (
              <Box sx={{ mt: 3, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  <strong>Statistics:</strong>
                </Typography>
                <Typography variant="body2">
                  • Total Codes: {generatedQRs.length}
                </Typography>
                <Typography variant="body2">
                  • Selected: {selectedQRs.size}
                </Typography>
                <Typography variant="body2">
                  • Last Generated: {new Date(generatedQRs[0]?.timestamp).toLocaleTimeString()}
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Right Panel - QR Codes Display */}
        <Grid item xs={12} lg={8}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2, minHeight: 500 }}>
            {/* Toolbar */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" fontWeight="medium">
                Generated QR Codes ({generatedQRs.length})
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {generatedQRs.length > 0 && (
                  <>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={handleSelectAll}
                      startIcon={<CheckCircle />}
                    >
                      {selectedQRs.size === generatedQRs.length ? 'Deselect All' : 'Select All'}
                    </Button>
                    
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={handleDeleteSelected}
                      startIcon={<Delete />}
                      disabled={selectedQRs.size === 0}
                      color="error"
                    >
                      Delete Selected ({selectedQRs.size})
                    </Button>
                    
                    <Divider orientation="vertical" flexItem />
                    
                    <Tooltip title="Download as PDF">
                      <Button
                        variant="contained"
                        size="small"
                        onClick={handleDownloadPDF}
                        disabled={exporting || generatedQRs.length === 0}
                        startIcon={exporting ? <CircularProgress size={20} /> : <PictureAsPdf />}
                      >
                        {exporting ? 'Exporting...' : 'Export PDF'}
                      </Button>
                    </Tooltip>
                  </>
                )}
              </Box>
            </Box>

            {/* QR Codes Grid */}
            {generatedQRs.length > 0 ? (
              <Box ref={qrCodesRef}>
                <Grid container spacing={layout.spacing}>
                  {generatedQRs.map(renderQRItem)}
                </Grid>
              </Box>
            ) : (
              // Empty State
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  py: 10,
                  textAlign: 'center',
                }}
              >
                <QrCode2 sx={{ fontSize: 80, color: 'action.disabled', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No QR Codes Generated Yet
                </Typography>
                <Typography variant="body2" color="text.disabled">
                  Fill in the form and click "Generate QR Codes" to create your first QR codes
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
          iconMapping={{
            success: <CheckCircle fontSize="inherit" />,
            error: <ErrorIcon fontSize="inherit" />,
            warning: <ErrorIcon fontSize="inherit" />,
            info: <InfoIcon fontSize="inherit" />,
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Settings sx={{ mr: 1, verticalAlign: 'middle' }} />
          Advanced Settings
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Layout Settings
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Columns"
                    type="number"
                    value={layout.columns}
                    onChange={(e) => setLayout({ ...layout, columns: parseInt(e.target.value) })}
                    size="small"
                    inputProps={{ min: 1, max: 6 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Spacing"
                    type="number"
                    value={layout.spacing}
                    onChange={(e) => setLayout({ ...layout, spacing: parseInt(e.target.value) })}
                    size="small"
                    inputProps={{ min: 1, max: 10 }}
                  />
                </Grid>
              </Grid>
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Display Options
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={layout.showLabels}
                    onChange={(e) => setLayout({ ...layout, showLabels: e.target.checked })}
                  />
                }
                label="Show Labels"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={layout.showID}
                    onChange={(e) => setLayout({ ...layout, showID: e.target.checked })}
                  />
                }
                label="Show QR ID"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={layout.showBorder}
                    onChange={(e) => setLayout({ ...layout, showBorder: e.target.checked })}
                  />
                }
                label="Show Border"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettingsOpen(false)}>Cancel</Button>
          <Button onClick={() => setSettingsOpen(false)} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default QRGenerator;