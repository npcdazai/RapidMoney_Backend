/**
 * Utility functions for generating diffs between current and pending data
 */

// Generate a detailed diff between two objects
exports.generateDiff = (current, pending) => {
  const diff = {
    added: {},
    modified: {},
    removed: {},
    summary: []
  };

  // Check for added/modified fields
  for (const key in pending) {
    if (current[key] === undefined) {
      diff.added[key] = pending[key];
      diff.summary.push(`Added: ${key}`);
    } else if (JSON.stringify(current[key]) !== JSON.stringify(pending[key])) {
      diff.modified[key] = {
        from: current[key],
        to: pending[key]
      };
      diff.summary.push(`Modified: ${key}`);
    }
  }

  // Check for removed fields
  for (const key in current) {
    if (pending[key] === undefined) {
      diff.removed[key] = current[key];
      diff.summary.push(`Removed: ${key}`);
    }
  }

  return diff;
};

// Generate a human-readable diff summary
exports.generateDiffSummary = (current, pending) => {
  const summary = [];
  
  for (const key in pending) {
    if (current[key] === undefined) {
      summary.push(`Added: ${key}`);
    } else if (JSON.stringify(current[key]) !== JSON.stringify(pending[key])) {
      if (typeof current[key] === 'string' && typeof pending[key] === 'string') {
        summary.push(`${key}: "${current[key]}" → "${pending[key]}"`);
      } else if (typeof current[key] === 'object' && typeof pending[key] === 'object') {
        summary.push(`${key}: Object updated`);
      } else {
        summary.push(`${key}: ${current[key]} → ${pending[key]}`);
      }
    }
  }

  return summary;
};

// Format diff for display in UI
exports.formatDiffForDisplay = (diff) => {
  const formatted = {
    title: 'Changes Summary',
    sections: []
  };

  if (Object.keys(diff.added).length > 0) {
    formatted.sections.push({
      title: 'Added Fields',
      type: 'added',
      fields: Object.keys(diff.added).map(key => ({
        name: key,
        value: diff.added[key]
      }))
    });
  }

  if (Object.keys(diff.modified).length > 0) {
    formatted.sections.push({
      title: 'Modified Fields',
      type: 'modified',
      fields: Object.keys(diff.modified).map(key => ({
        name: key,
        from: diff.modified[key].from,
        to: diff.modified[key].to
      }))
    });
  }

  if (Object.keys(diff.removed).length > 0) {
    formatted.sections.push({
      title: 'Removed Fields',
      type: 'removed',
      fields: Object.keys(diff.removed).map(key => ({
        name: key,
        value: diff.removed[key]
      }))
    });
  }

  return formatted;
}; 