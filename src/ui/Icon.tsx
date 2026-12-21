// SF Symbols on iOS, the matching Material Symbol on Android.
import { SymbolView, type AndroidSymbol, type SymbolViewProps } from 'expo-symbols'
import { Platform } from 'react-native'

const MATERIAL = {
  link: 'link',
  'fork.knife': 'restaurant',
  photo: 'image',
  'chevron.right': 'chevron_right',
  'chevron.left': 'arrow_back',
  'chevron.up': 'expand_less',
  'chevron.down': 'expand_more',
  'checkmark.circle.fill': 'check_circle',
  'exclamationmark.circle.fill': 'error',
  circle: 'radio_button_unchecked',
  'info.circle': 'info',
  lightbulb: 'lightbulb',
  'square.and.arrow.up': 'share',
  'arrow.up.right.square': 'open_in_new',
  'text.quote': 'format_quote',
  trash: 'delete',
  clock: 'schedule',
  'person.2': 'group',
  'play.rectangle': 'smart_display',
  'frying.pan': 'skillet',
  tag: 'sell',
  cart: 'shopping_cart'
} as const satisfies Record<string, AndroidSymbol>

export type IconName = keyof typeof MATERIAL

type Props = Omit<SymbolViewProps, 'name' | 'weight'> & { name: IconName; weight?: 'semibold' }

export function Icon({ name, weight, ...props }: Props) {
  return (
    <SymbolView
      name={{ ios: name, android: MATERIAL[name] }}
      weight={Platform.OS === 'ios' ? weight : undefined}
      {...props}
    />
  )
}
