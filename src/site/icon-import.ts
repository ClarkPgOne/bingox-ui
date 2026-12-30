// Shared with the package generator, so copied names match the public exports.
export function iconComponentName(name: string) {
  return name[0].toUpperCase() + name.slice(1) + 'Icon'
}

export function iconImportLine(name: string) {
  return 'import ' + iconComponentName(name) + " from '@bingox/ui/icons/" + name + "'"
}

export function iconImport(name: string) {
  return iconImportLine(name) + '\n\n<' + iconComponentName(name) + ' />'
}
