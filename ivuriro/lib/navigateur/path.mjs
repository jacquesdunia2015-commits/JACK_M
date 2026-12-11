export default { dirname: p => p.split('/').slice(0, -1).join('/') || '.' };
