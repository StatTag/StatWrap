import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';


jest.mock('@mui/material', () => {
  const React = require('react');
  return {
    Box: ({ children, ...props }) =>
      React.createElement('mock-box', props, children),
    Button: ({ children, ...props }) =>
      React.createElement('mock-button', props, children),
    List: ({ children, ...props }) =>
      React.createElement('mock-list', props, children),
    ListItemButton: ({ children, onClick, selected, ...props }) =>
      React.createElement('mock-list-item-button', { onClick, selected, ...props }, children),
    ListItemText: ({ primary, secondary, ...props }) =>
      React.createElement('mock-list-item-text', { ...props }, primary, secondary),
    IconButton: ({ children, onClick, ...props }) =>
      React.createElement('mock-icon-button', { onClick, ...props }, children),
    Tooltip: ({ children, title, ...props }) =>
      React.createElement('mock-tooltip', { title, ...props }, children),
    Typography: ({ children, ...props }) =>
      React.createElement('mock-typography', props, children),
  };
});
jest.mock('@mui/icons-material/Add', () => {
  const React = require('react');
  return { __esModule: true, default: () => React.createElement('mock-add-icon') };
});
jest.mock('@mui/icons-material/Edit', () => {
  const React = require('react');
  return { __esModule: true, default: () => React.createElement('mock-edit-icon') };
});
jest.mock('@mui/icons-material/FileUpload', () => {
  const React = require('react');
  return { __esModule: true, default: () => React.createElement('mock-file-upload-icon') };
});
jest.mock('@mui/icons-material/Delete', () => {
  const React = require('react');
  return { __esModule: true, default: () => React.createElement('mock-delete-icon') };
});


const ProjectTemplateList =
  require('../../app/components/ProjectTemplateList/ProjectTemplateList').default;


const builtInTemplate = {
  id: 'STATWRAP-BASIC',
  version: '1',
  name: 'Basic Research',
  description: 'A basic research project structure',
};

const customTemplate = {
  id: 'CUSTOM-12345',
  version: '1',
  name: 'My Lab Template',
  description: 'Custom lab template',
  isCustom: true,
};

const mixedTemplates = [builtInTemplate, customTemplate];
const createTemplate = {
  id: 'STATWRAP-CUSTOM',
  version: '1',
  name: 'New Custom Template',
};

describe('components', () => {
  describe('ProjectTemplateList', () => {

    it('should render a list item for each template', () => {
      const onSelect = jest.fn();
      const renderer = TestRenderer.create(
        <ProjectTemplateList templates={mixedTemplates} onSelect={onSelect} />,
      );
      const items = renderer.root.findAllByType('mock-list-item-button');
      expect(items.length).toBe(2);
    });

    it('allows long template names and descriptions to wrap without truncation', () => {
      const template = {
        ...customTemplate,
        name: 'A very long template name',
        description: `A detailed description ${'longunbrokenword'.repeat(10)}`,
      };
      const renderer = TestRenderer.create(
        <ProjectTemplateList templates={[template]} onSelect={jest.fn()} />,
      );
      const text = renderer.root.findByType('mock-list-item-text');
      expect(text.children).toEqual([template.name, template.description]);
      expect(text.props.slotProps?.primary?.noWrap).not.toBe(true);
      expect(text.props.slotProps?.secondary?.noWrap).not.toBe(true);
      expect(text.props.sx.overflowWrap).toBe('anywhere');
    });

    it('groups interleaved templates beneath their respective headers', () => {
      const onSelect = jest.fn();
      const renderer = TestRenderer.create(
        <ProjectTemplateList templates={[customTemplate, createTemplate, builtInTemplate]} onSelect={onSelect} />,
      );
      const sections = renderer.root.findAllByType('mock-list').slice(1);
      expect(sections.map((section) => section.props['aria-label'])).toEqual([
        'Built-in templates', 'My templates',
      ]);
      const headings = renderer.root.findAllByType('mock-typography');
      expect(headings.map((heading) => heading.children[0])).toEqual([
        'Built-in templates', 'My templates',
      ]);
      expect(headings.every((heading) => heading.props.sx.fontWeight === 'bold')).toBe(true);
      expect(sections.map((section) =>
        section.findAllByType('mock-list-item-text').map((item) => item.children[0])
      )).toEqual([['Basic Research'], ['My Lab Template']]);
    });

    it('keeps the custom section and create action available without custom templates', () => {
      const onSelect = jest.fn();
      const renderer = TestRenderer.create(
        <ProjectTemplateList templates={[builtInTemplate, createTemplate]} onSelect={onSelect} />,
      );
      const customSection = renderer.root.findAllByType('mock-list')[2];
      expect(customSection.props['aria-label']).toBe('My templates');
      expect(customSection.findAllByType('mock-list-item-button')).toHaveLength(0);
      act(() => { renderer.root.findByType('mock-button').props.onClick(); });
      expect(onSelect).toHaveBeenCalledWith(createTemplate.id, createTemplate.version);
    });

    it('does not offer creation when the creation option is unavailable', () => {
      const renderer = TestRenderer.create(
        <ProjectTemplateList templates={[builtInTemplate]} onSelect={jest.fn()} />,
      );
      expect(renderer.root.findAllByType('mock-button')).toHaveLength(0);
    });

    it('should render Edit, Export, and Delete icon buttons ONLY for custom templates', () => {
      const onSelect = jest.fn();
      const renderer = TestRenderer.create(
        <ProjectTemplateList
          templates={mixedTemplates}
          onSelect={onSelect}
          onEdit={jest.fn()}
          onExport={jest.fn()}
          onDelete={jest.fn()}
        />,
      );

      const iconButtons = renderer.root.findAllByType('mock-icon-button');
      expect(iconButtons.length).toBe(3);
    });

    it('should NOT render action icons for built-in templates even when handlers are provided', () => {
      const onSelect = jest.fn();
      const renderer = TestRenderer.create(
        <ProjectTemplateList
          templates={[builtInTemplate]}
          onSelect={onSelect}
          onEdit={jest.fn()}
          onExport={jest.fn()}
          onDelete={jest.fn()}
        />,
      );
      const iconButtons = renderer.root.findAllByType('mock-icon-button');
      expect(iconButtons.length).toBe(0);
    });

    it('should call onSelect with the template id and version when a list item is clicked', () => {
      const onSelect = jest.fn();
      const renderer = TestRenderer.create(
        <ProjectTemplateList templates={[builtInTemplate]} onSelect={onSelect} />,
      );
      const item = renderer.root.findByType('mock-list-item-button');
      act(() => { item.props.onClick(); });
      expect(onSelect).toHaveBeenCalledWith('STATWRAP-BASIC', '1');
    });

    it('preserves selection for custom templates after grouping', () => {
      const onSelect = jest.fn();
      const renderer = TestRenderer.create(
        <ProjectTemplateList
          templates={[customTemplate, builtInTemplate]}
          selectedTemplate={{ id: customTemplate.id, version: customTemplate.version }}
          onSelect={onSelect}
        />,
      );
      const items = renderer.root.findAllByType('mock-list-item-button');
      expect(items.map((item) => item.props.selected)).toEqual([false, true]);
      act(() => { items[1].props.onClick(); });
      expect(onSelect).toHaveBeenCalledWith(customTemplate.id, customTemplate.version);
    });

    it('should call onEdit with the full template object when the edit icon is clicked', () => {
      const onSelect = jest.fn();
      const onEdit = jest.fn();
      const renderer = TestRenderer.create(
        <ProjectTemplateList
          templates={[customTemplate]}
          onSelect={onSelect}
          onEdit={onEdit}
          onExport={jest.fn()}
          onDelete={jest.fn()}
        />,
      );
      const iconButtons = renderer.root.findAllByType('mock-icon-button');

      act(() => { iconButtons[0].props.onClick(); });
      expect(onEdit).toHaveBeenCalledWith(customTemplate);
    });

    it('should call onExport with the template id when the export icon is clicked', () => {
      const onSelect = jest.fn();
      const onExport = jest.fn();
      const renderer = TestRenderer.create(
        <ProjectTemplateList
          templates={[customTemplate]}
          onSelect={onSelect}
          onEdit={jest.fn()}
          onExport={onExport}
          onDelete={jest.fn()}
        />,
      );
      const iconButtons = renderer.root.findAllByType('mock-icon-button');

      act(() => { iconButtons[1].props.onClick(); });
      expect(onExport).toHaveBeenCalledWith(customTemplate);
    });

    it('should call onDelete with the full template object when the delete icon is clicked', () => {
      const onSelect = jest.fn();
      const onDelete = jest.fn();
      const renderer = TestRenderer.create(
        <ProjectTemplateList
          templates={[customTemplate]}
          onSelect={onSelect}
          onEdit={jest.fn()}
          onExport={jest.fn()}
          onDelete={onDelete}
        />,
      );
      const iconButtons = renderer.root.findAllByType('mock-icon-button');

      act(() => { iconButtons[2].props.onClick(); });
      expect(onDelete).toHaveBeenCalledWith(customTemplate);
    });
  });
});
