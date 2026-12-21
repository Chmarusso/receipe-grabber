// Android has no iOS semantic colors, so the theme reads these resources
// (PlatformColor('@color/rg_*')). values-night supplies the dark palette.
// The values mirror the iOS system colors so both apps look the same.
const { AndroidConfig, withAndroidColors, withAndroidColorsNight } = require('expo/config-plugins')

const LIGHT = {
  rg_bg: '#FFFFFF',
  rg_fill: '#F2F2F7',
  rg_fill_strong: '#1F767680',
  rg_label: '#000000',
  rg_secondary: '#993C3C43',
  rg_tertiary: '#4D3C3C43',
  rg_separator: '#4A3C3C43',
  rg_border: '#C6C6C8',
  rg_accent: '#5E6AD2',
  rg_done: '#34C759',
  rg_danger: '#FF3B30'
}

const DARK = {
  rg_bg: '#000000',
  rg_fill: '#1C1C1E',
  rg_fill_strong: '#3D767680',
  rg_label: '#FFFFFF',
  rg_secondary: '#99EBEBF5',
  rg_tertiary: '#4DEBEBF5',
  rg_separator: '#99545458',
  rg_border: '#38383A',
  rg_accent: '#8A92EA',
  rg_done: '#30D158',
  rg_danger: '#FF453A'
}

const apply = (palette) => (config) => {
  for (const [name, value] of Object.entries(palette)) {
    config.modResults = AndroidConfig.Colors.setColorItem(
      AndroidConfig.Resources.buildResourceItem({ name, value }),
      config.modResults
    )
  }
  return config
}

module.exports = (config) => withAndroidColorsNight(withAndroidColors(config, apply(LIGHT)), apply(DARK))
