import React from 'react';
import PropTypes from 'prop-types';
import { Box, Button, List, ListItemButton, ListItemText, IconButton, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import DeleteIcon from '@mui/icons-material/Delete';

function ProjectTemplateList({
  templates,
  selectedTemplate = null,
  onSelect,
  onEdit,
  onExport,
  onDelete
}) {
  const createItem = templates && templates.find((type) => type.id === 'STATWRAP-CUSTOM');
  const sections = [
    {
      title: 'Built-in templates',
      templates: templates ? templates.filter((type) => !type.isCustom && type.id !== 'STATWRAP-CUSTOM') : [],
    },
    {
      title: 'My templates',
      templates: templates ? templates.filter((type) => type.isCustom && type.id !== 'STATWRAP-CUSTOM') : [],
    },
  ];

  return (
    <List dense disablePadding sx={{ width: '100%' }}>
      {sections.map((section) => (
        <li key={section.title}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 1,
              bgcolor: 'action.hover',
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Typography component="span" variant="subtitle2" sx={{ fontWeight: 'bold' }}>
              {section.title}
            </Typography>
            {section.title === 'My templates' && createItem && (
              <Button
                size="small"
                startIcon={<AddIcon />}
                sx={{ ml: 'auto', color: '#4e2a84' }}
                onClick={() => onSelect(createItem.id, createItem.version)}
              >
                Create
              </Button>
            )}
          </Box>
          <List dense disablePadding aria-label={section.title}>
            {section.templates.map((type) => (
              <ListItemButton
                selected={
                  !!selectedTemplate &&
                  type.id === selectedTemplate.id &&
                  type.version === selectedTemplate.version
                }
                key={`${type.id}-${type.version}`}
                onClick={() => onSelect(type.id, type.version)}
              >
                <ListItemText
                  primary={type.name}
                  secondary={type.description}
                  sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                />
                {type.isCustom && (
                  <span
                    onClick={(e) => e.stopPropagation()}
                    style={{ display: 'flex', flexShrink: 0, gap: '2px' }}
                  >
                    <Tooltip title="Edit">
                      <IconButton size="small" aria-label="Edit" onClick={() => onEdit && onEdit(type)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Export as ZIP">
                      <IconButton size="small" aria-label="Export as ZIP" onClick={() => onExport && onExport(type)}>
                        <FileUploadIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" aria-label="Delete" onClick={() => onDelete && onDelete(type)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </span>
                )}
              </ListItemButton>
            ))}
          </List>
        </li>
      ))}
    </List>
  );
}

ProjectTemplateList.defaultProps = {
  selectedTemplate: null,
  onEdit: null,
  onExport: null,
  onDelete: null,
};

ProjectTemplateList.propTypes = {
  templates: PropTypes.array.isRequired,
  selectedTemplate: PropTypes.object,
  onSelect: PropTypes.func.isRequired,
  onEdit: PropTypes.func,
  onExport: PropTypes.func,
  onDelete: PropTypes.func,
};

export default ProjectTemplateList;
