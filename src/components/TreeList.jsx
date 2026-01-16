import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  TextField,
  InputAdornment,
  Chip,
  Paper,
  IconButton,
  Tooltip,
  Slide,
  Avatar,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  LinearProgress,
  Divider,
  Stack,
  useTheme
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  LocationOn,
  Park,
  QrCode2,
  Grass,
  Timeline,
  Visibility,
  Forest,
  SatelliteAlt,
  ChevronRight,
  Spa,
  Nature,
  FilterAlt,
  Clear,
  Sort as SortIcon
} from '@mui/icons-material';

const TreeList = ({ trees = [], season = 'spring' }) => {
  const theme = useTheme();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'species', direction: 'asc' });
  const [selectedTree, setSelectedTree] = useState(null);
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: [],
    site: [],
    species: []
  });

  // Beautiful seasonal color schemes
  const seasonalPalettes = {
    spring: {
      primary: '#4CAF50',
      secondary: '#81C784',
      accent: '#FFD54F',
      light: '#E8F5E9',
      dark: '#388E3C'
    },
    summer: {
      primary: '#2E7D32',
      secondary: '#66BB6A',
      accent: '#FFB74D',
      light: '#F1F8E9',
      dark: '#1B5E20'
    },
    autumn: {
      primary: '#8D6E63',
      secondary: '#A1887F',
      accent: '#FF8A65',
      light: '#EFEBE9',
      dark: '#5D4037'
    },
    winter: {
      primary: '#546E7A',
      secondary: '#90A4AE',
      accent: '#80CBC4',
      light: '#ECEFF1',
      dark: '#37474F'
    }
  };

  const currentPalette = seasonalPalettes[season];

  // Enhanced status configuration with available icons
  const statusConfig = useMemo(() => ({
    planted: {
      label: 'Planted',
      color: '#4CAF50',
      icon: <Grass sx={{ fontSize: 16 }} />,
      bgColor: '#E8F5E9'
    },
    growing: {
      label: 'Growing',
      color: '#2196F3',
      icon: <Spa sx={{ fontSize: 16 }} />,
      bgColor: '#E3F2FD'
    },
    mature: {
      label: 'Mature',
      color: '#9C27B0',
      icon: <Forest sx={{ fontSize: 16 }} />,
      bgColor: '#F3E5F5'
    },
    harvested: {
      label: 'Harvested',
      color: '#FF9800',
      icon: <Timeline sx={{ fontSize: 16 }} />,
      bgColor: '#FFF3E0'
    },
    deceased: {
      label: 'Deceased',
      color: '#757575',
      icon: <Park sx={{ fontSize: 16 }} />,
      bgColor: '#FAFAFA'
    }
  }), []);

  // Handler functions
  const handleChangePage = (_, newPage) => setPage(newPage);

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Calculate statistics
  const treeStats = useMemo(() => ({
    total: trees.length,
    byStatus: trees.reduce((acc, tree) => {
      acc[tree.status] = (acc[tree.status] || 0) + 1;
      return acc;
    }, {}),
    uniqueSpecies: new Set(trees.map(tree => tree.species)).size,
    activeSites: new Set(trees.map(tree => tree.site_name)).size,
    withCoordinates: trees.filter(tree => tree.gps_lat && tree.gps_long).length
  }), [trees]);

  // Get unique values for filters
  const uniqueValues = useMemo(() => ({
    status: [...new Set(trees.map(tree => tree.status))].filter(Boolean).sort(),
    site: [...new Set(trees.map(tree => tree.site_name))].filter(Boolean).sort(),
    species: [...new Set(trees.map(tree => tree.species))].filter(Boolean).sort()
  }), [trees]);

  // Filter and sort trees
  const filteredTrees = useMemo(() => {
    let result = trees.filter(tree => {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        tree.species?.toLowerCase().includes(term) ||
        tree.qr_code?.toLowerCase().includes(term) ||
        tree.site_name?.toLowerCase().includes(term) ||
        tree.status?.toLowerCase().includes(term);

      const matchesFilters =
        (filters.status.length === 0 || filters.status.includes(tree.status)) &&
        (filters.site.length === 0 || filters.site.includes(tree.site_name)) &&
        (filters.species.length === 0 || filters.species.includes(tree.species));

      return matchesSearch && matchesFilters;
    });

    // Sorting logic
    result.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      
      if (sortConfig.key === 'gps_lat' || sortConfig.key === 'gps_long') {
        aVal = parseFloat(aVal) || 0;
        bVal = parseFloat(bVal) || 0;
      }
      
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [trees, searchTerm, filters, sortConfig]);

  const paginatedTrees = filteredTrees.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Reset page when filters change
  useEffect(() => {
    setPage(0);
  }, [searchTerm, filters]);

  const toggleFilter = (type, value) => {
    setFilters(prev => ({
      ...prev,
      [type]: prev[type].includes(value)
        ? prev[type].filter(v => v !== value)
        : [...prev[type], value]
    }));
  };

  const clearFilters = () => {
    setFilters({ status: [], site: [], species: [] });
  };

  // Tree Detail Dialog Component
  const TreeDetailDialog = ({ tree, open, onClose }) => (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="sm" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          overflow: 'hidden'
        }
      }}
    >
      <DialogTitle sx={{
        bgcolor: statusConfig[tree?.status]?.color || currentPalette.primary,
        color: 'white',
        py: 2,
        position: 'relative'
      }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Avatar sx={{ 
            bgcolor: 'rgba(255,255,255,0.2)',
            width: 40,
            height: 40
          }}>
            {statusConfig[tree?.status]?.icon || <Nature />}
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight={600}>
              {tree?.species || 'Unknown Species'}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              ID: {tree?.qr_code || 'N/A'}
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Chip
                label={statusConfig[tree?.status]?.label || 'Unknown'}
                size="medium"
                icon={statusConfig[tree?.status]?.icon}
                sx={{
                  bgcolor: statusConfig[tree?.status]?.bgColor,
                  color: statusConfig[tree?.status]?.color,
                  fontWeight: 500,
                  px: 1
                }}
              />
              <Typography variant="body2" color="text.secondary">
                Last updated: {tree?.last_updated || 'Unknown'}
              </Typography>
            </Stack>
          </Grid>

          <Grid item xs={12}>
            <Divider />
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Location Details
            </Typography>
            <Stack spacing={2}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Site
                </Typography>
                <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <LocationOn color="action" fontSize="small" />
                  {tree?.site_name || 'Not specified'}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  GPS Coordinates
                </Typography>
                {tree?.gps_lat && tree?.gps_long ? (
                  <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    <SatelliteAlt color="action" fontSize="small" />
                    {`${Number(tree.gps_lat).toFixed(6)}, ${Number(tree.gps_long).toFixed(6)}`}
                  </Typography>
                ) : (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    No coordinates available
                  </Typography>
                )}
              </Box>
            </Stack>
          </Grid>

          {tree?.notes && (
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Notes
              </Typography>
              <Typography variant="body2" sx={{
                p: 2,
                bgcolor: 'grey.50',
                borderRadius: 1,
                fontStyle: 'italic'
              }}>
                {tree.notes}
              </Typography>
            </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 2, pt: 0 }}>
        <Button onClick={onClose} sx={{ color: 'text.secondary' }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );

  // Filter Dialog Component
  const FilterDialog = () => (
    <Dialog 
      open={filterDialogOpen} 
      onClose={() => setFilterDialogOpen(false)} 
      maxWidth="sm" 
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <FilterAlt />
          <Box>
            <Typography variant="h6" fontWeight={600}>
              Filter Trees
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Select values to filter the tree list
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3}>
          {['status', 'site', 'species'].map(type => (
            <Box key={type}>
              <Typography variant="subtitle1" fontWeight={500} gutterBottom sx={{ textTransform: 'capitalize' }}>
                {type} ({uniqueValues[type].length})
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1}>
                {uniqueValues[type].map(value => {
                  const isSelected = filters[type].includes(value);
                  return (
                    <Chip
                      key={value}
                      label={value}
                      onClick={() => toggleFilter(type, value)}
                      color={isSelected ? 'primary' : 'default'}
                      variant={isSelected ? 'filled' : 'outlined'}
                      size="small"
                      sx={{
                        mb: 1,
                        ...(isSelected && {
                          bgcolor: currentPalette.light,
                          color: currentPalette.dark,
                          borderColor: currentPalette.primary
                        })
                      }}
                    />
                  );
                })}
              </Stack>
            </Box>
          ))}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button 
          onClick={clearFilters} 
          color="inherit" 
          disabled={!Object.values(filters).some(arr => arr.length > 0)}
          startIcon={<Clear />}
        >
          Clear All
        </Button>
        <Box flex={1} />
        <Button onClick={() => setFilterDialogOpen(false)} variant="contained">
          Apply Filters
        </Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <Box sx={{ py: 3 }}>
      {/* Header Stats Cards */}
      <Slide direction="down" in timeout={500}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} lg={3}>
            <Card sx={{
              bgcolor: currentPalette.light,
              border: `1px solid ${currentPalette.secondary}20`,
              borderRadius: 2,
              height: '100%',
              transition: 'transform 0.2s, box-shadow 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 4
              }
            }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar sx={{ 
                    bgcolor: currentPalette.primary,
                    width: 48,
                    height: 48
                  }}>
                    <Forest />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700} color={currentPalette.dark}>
                      {treeStats.total}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Trees
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <Card sx={{
              bgcolor: '#F3E5F5',
              border: '1px solid #9C27B020',
              borderRadius: 2,
              height: '100%',
              transition: 'transform 0.2s, box-shadow 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 4
              }
            }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar sx={{ 
                    bgcolor: '#9C27B0',
                    width: 48,
                    height: 48
                  }}>
                    <Nature />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700} color="#7B1FA2">
                      {treeStats.uniqueSpecies}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Unique Species
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <Card sx={{
              bgcolor: '#E3F2FD',
              border: '1px solid #2196F320',
              borderRadius: 2,
              height: '100%',
              transition: 'transform 0.2s, box-shadow 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 4
              }
            }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar sx={{ 
                    bgcolor: '#2196F3',
                    width: 48,
                    height: 48
                  }}>
                    <LocationOn />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700} color="#1565C0">
                      {treeStats.activeSites}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Active Sites
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <Card sx={{
              bgcolor: '#E8F5E9',
              border: '1px solid #4CAF5020',
              borderRadius: 2,
              height: '100%',
              transition: 'transform 0.2s, box-shadow 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 4
              }
            }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar sx={{ 
                    bgcolor: '#4CAF50',
                    width: 48,
                    height: 48
                  }}>
                    <Spa />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700} color="#388E3C">
                      {treeStats.byStatus.growing || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Currently Growing
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Slide>

      {/* Search and Filter Bar */}
      <Card sx={{
        mb: 3,
        p: 2,
        borderRadius: 2,
        bgcolor: 'background.paper',
        border: `1px solid ${theme.palette.divider}`,
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
      }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            fullWidth
            size="medium"
            placeholder="Search trees by species, QR code, site, or status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
              sx: { 
                borderRadius: 2,
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: theme.palette.divider
                }
              }
            }}
          />
          
          <Tooltip title="Filter trees">
            <IconButton 
              onClick={() => setFilterDialogOpen(true)}
              sx={{
                bgcolor: Object.values(filters).some(arr => arr.length > 0) 
                  ? currentPalette.light 
                  : 'transparent',
                border: `1px solid ${Object.values(filters).some(arr => arr.length > 0) 
                  ? currentPalette.primary 
                  : theme.palette.divider}`,
                width: 48,
                height: 48,
                '&:hover': {
                  bgcolor: currentPalette.light,
                  transform: 'scale(1.05)'
                },
                transition: 'all 0.2s'
              }}
            >
              <FilterIcon 
                fontSize="medium"
                color={Object.values(filters).some(arr => arr.length > 0) 
                  ? 'primary' 
                  : 'action'} 
              />
            </IconButton>
          </Tooltip>

          <Box sx={{ 
            minWidth: 140, 
            textAlign: 'right',
            display: { xs: 'none', sm: 'block' }
          }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              {filteredTrees.length} of {trees.length} trees
            </Typography>
            <LinearProgress 
              variant="determinate" 
              value={(filteredTrees.length / Math.max(trees.length, 1)) * 100}
              sx={{ 
                height: 6,
                borderRadius: 3,
                bgcolor: 'grey.100',
                '& .MuiLinearProgress-bar': {
                  bgcolor: currentPalette.primary,
                  borderRadius: 3
                }
              }}
            />
          </Box>
        </Stack>

        {/* Active filters display */}
        {Object.values(filters).some(arr => arr.length > 0) && (
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 2, flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Active filters:
            </Typography>
            {Object.entries(filters).map(([type, values]) =>
              values.map(value => (
                <Chip
                  key={`${type}-${value}`}
                  label={`${type}: ${value}`}
                  size="small"
                  onDelete={() => toggleFilter(type, value)}
                  deleteIcon={<Clear fontSize="small" />}
                  sx={{ 
                    bgcolor: currentPalette.light,
                    color: currentPalette.dark,
                    fontSize: '0.75rem',
                    height: 24
                  }}
                />
              ))
            )}
            {Object.values(filters).some(arr => arr.length > 0) && (
              <Button
                size="small"
                onClick={clearFilters}
                sx={{ 
                  ml: 1, 
                  fontSize: '0.75rem',
                  color: currentPalette.primary
                }}
                startIcon={<Clear />}
              >
                Clear all
              </Button>
            )}
          </Stack>
        )}
      </Card>

      {/* Tree Table */}
      <Paper sx={{
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
      }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ 
              bgcolor: currentPalette.light,
              borderBottom: `2px solid ${currentPalette.secondary}30`
            }}>
              <TableRow>
                {[
                  { key: 'qr_code', label: 'QR Code', width: 180 },
                  { key: 'species', label: 'Species', width: 200 },
                  { key: 'status', label: 'Status', width: 150 },
                  { key: 'site_name', label: 'Site', width: 180 },
                  { key: 'gps_lat', label: 'Coordinates', width: 200 },
                  { key: 'actions', label: '', width: 100 }
                ].map((column) => (
                  <TableCell
                    key={column.key}
                    sx={{
                      width: column.width,
                      fontWeight: 600,
                      color: currentPalette.dark,
                      cursor: column.key !== 'actions' ? 'pointer' : 'default',
                      '&:hover': column.key !== 'actions' ? {
                        bgcolor: 'rgba(0,0,0,0.04)'
                      } : {},
                      py: 2,
                      borderBottom: 'none',
                      whiteSpace: 'nowrap'
                    }}
                    onClick={column.key !== 'actions' ? () => handleSort(column.key) : undefined}
                  >
                    <Stack direction="row" alignItems="center" spacing={1}>
                      {column.key !== 'actions' && sortConfig.key === column.key ? (
                        <SortIcon 
                          sx={{ 
                            fontSize: 18,
                            color: currentPalette.primary,
                            transform: sortConfig.direction === 'desc' ? 'rotate(180deg)' : 'none',
                            transition: 'transform 0.2s'
                          }} 
                        />
                      ) : (
                        <Box sx={{ width: 18 }} />
                      )}
                      <Typography variant="subtitle2">
                        {column.label}
                      </Typography>
                    </Stack>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {paginatedTrees.map((tree, index) => (
                <TableRow 
                  key={tree.qr_code || tree.id || index}
                  hover
                  sx={{
                    '&:hover': {
                      bgcolor: `${currentPalette.light}60`
                    },
                    '&:last-child td': {
                      borderBottom: 'none'
                    },
                    transition: 'background-color 0.2s'
                  }}
                >
                  <TableCell sx={{ py: 2.5 }}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <QrCode2 sx={{ 
                        color: currentPalette.primary, 
                        fontSize: 20,
                        opacity: 0.8
                      }} />
                      <Typography variant="body2" fontWeight={500} fontFamily="monospace">
                        {tree.qr_code || '—'}
                      </Typography>
                    </Stack>
                  </TableCell>
                  
                  <TableCell sx={{ py: 2.5 }}>
                    <Typography variant="body2" fontWeight={500}>
                      {tree.species || '—'}
                    </Typography>
                  </TableCell>
                  
                  <TableCell sx={{ py: 2.5 }}>
                    <Chip
                      label={statusConfig[tree.status]?.label || tree.status || 'Unknown'}
                      size="small"
                      icon={statusConfig[tree.status]?.icon}
                      sx={{
                        bgcolor: statusConfig[tree.status]?.bgColor || 'grey.100',
                        color: statusConfig[tree.status]?.color || 'grey.600',
                        fontWeight: 500,
                        height: 26,
                        '& .MuiChip-icon': {
                          color: statusConfig[tree.status]?.color || 'grey.600',
                          ml: 0.5
                        }
                      }}
                    />
                  </TableCell>
                  
                  <TableCell sx={{ py: 2.5 }}>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <LocationOn sx={{ 
                        color: currentPalette.secondary, 
                        fontSize: 18 
                      }} />
                      <Typography variant="body2">
                        {tree.site_name || '—'}
                      </Typography>
                    </Stack>
                  </TableCell>
                  
                  <TableCell sx={{ py: 2.5 }}>
                    {tree.gps_lat && tree.gps_long ? (
                      <Stack direction="row" alignItems="center" spacing={0.5}>
                        <SatelliteAlt sx={{ 
                          color: currentPalette.secondary, 
                          fontSize: 18 
                        }} />
                        <Typography variant="body2" color="text.secondary" fontFamily="monospace">
                          {`${Number(tree.gps_lat).toFixed(5)}, ${Number(tree.gps_long).toFixed(5)}`}
                        </Typography>
                      </Stack>
                    ) : (
                      <Typography variant="body2" color="text.secondary" fontStyle="italic">
                        No coordinates
                      </Typography>
                    )}
                  </TableCell>
                  
                  <TableCell align="right" sx={{ py: 2.5 }}>
                    <Tooltip title="View details" arrow>
                      <IconButton
                        size="small"
                        onClick={() => setSelectedTree(tree)}
                        sx={{
                          color: currentPalette.primary,
                          bgcolor: `${currentPalette.primary}08`,
                          '&:hover': {
                            bgcolor: `${currentPalette.primary}16`,
                            transform: 'scale(1.1)'
                          },
                          transition: 'all 0.2s'
                        }}
                      >
                        <Visibility fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Pagination */}
      {filteredTrees.length > 0 && (
        <Box sx={{ 
          mt: 2,
          p: 2,
          bgcolor: 'background.paper',
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`
        }}>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredTrees.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{
              '& .MuiTablePagination-toolbar': {
                minHeight: 60,
                px: 0
              },
              '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                my: 1,
                fontSize: '0.875rem'
              },
              '& .MuiTablePagination-actions': {
                ml: 1
              }
            }}
          />
        </Box>
      )}

      {/* Empty State */}
      {paginatedTrees.length === 0 && (
        <Box sx={{
          textAlign: 'center',
          py: 8,
          px: 2,
          bgcolor: 'background.paper',
          borderRadius: 2,
          border: `1px dashed ${theme.palette.divider}`,
          mt: 2
        }}>
          <Avatar sx={{
            width: 64,
            height: 64,
            bgcolor: currentPalette.light,
            color: currentPalette.primary,
            mb: 2,
            mx: 'auto'
          }}>
            <Forest sx={{ fontSize: 32 }} />
          </Avatar>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {searchTerm || Object.values(filters).some(arr => arr.length > 0)
              ? 'No matching trees found'
              : 'No trees available'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400, mx: 'auto', mb: 2 }}>
            {searchTerm || Object.values(filters).some(arr => arr.length > 0)
              ? 'Try adjusting your search term or clearing some filters'
              : 'Add trees to get started'}
          </Typography>
          {(searchTerm || Object.values(filters).some(arr => arr.length > 0)) && (
            <Button
              onClick={clearFilters}
              variant="outlined"
              sx={{ mt: 1 }}
              startIcon={<Clear />}
            >
              Clear all filters
            </Button>
          )}
        </Box>
      )}

      {/* Dialogs */}
      {selectedTree && (
        <TreeDetailDialog
          tree={selectedTree}
          open={!!selectedTree}
          onClose={() => setSelectedTree(null)}
        />
      )}

      <FilterDialog />
    </Box>
  );
};

export default TreeList;