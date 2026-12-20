// One stored recipe: cover, properties, ingredients, products, steps, tips,
// the engineer's table (and its saved image), and the video it came from.
import { Image } from 'expo-image'
import { router, useLocalSearchParams } from 'expo-router'
import * as Sharing from 'expo-sharing'
import { SymbolView, type SFSymbol } from 'expo-symbols'
import { useEffect, useState, type ReactNode } from 'react'
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { Ingredient, Product, Recipe } from '../../lib/recipe'
import { deleteRecipe, loadRecipe } from '../../lib/storage'
import { platformName } from '../../lib/treg'
import { EngineerTable } from '../../ui/EngineerTable'
import { colors, hairline, radius, type } from '../../ui/theme'

const PRODUCT: Record<Product['kind'], { label: string; icon: SFSymbol }> = {
  equipment: { label: 'Tool', icon: 'frying.pan' },
  brand: { label: 'Brand', icon: 'tag' },
  'store-bought': { label: 'Store-bought', icon: 'cart' }
}

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const insets = useSafeAreaInsets()
  const [recipe, setRecipe] = useState<Recipe | null | undefined>(undefined)
  const [showSource, setShowSource] = useState(false)

  useEffect(() => {
    loadRecipe(id).then(setRecipe)
  }, [id])

  if (recipe === undefined) return <View style={{ flex: 1, backgroundColor: colors.bg }} />
  if (recipe === null) {
    return (
      <View style={[styles.missing, { paddingTop: insets.top + 80 }]}>
        <Text style={type.headline}>Recipe not found</Text>
        <Pressable onPress={() => router.replace('/')}>
          <Text style={[type.body, { color: colors.accent }]}>Back to recipes</Text>
        </Pressable>
      </View>
    )
  }

  const platform = platformName(recipe.platform || 'instagram')
  const author = recipe.author
    ? recipe.platform === 'youtube' || recipe.author.startsWith('@')
      ? recipe.author
      : `@${recipe.author}`
    : ''

  const remove = () =>
    Alert.alert('Delete recipe?', `“${recipe.title}” and its images will be removed from this phone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteRecipe(recipe.id)
          router.replace('/')
        }
      }
    ])

  const shareTable = () => {
    if (recipe.tableImageFile) Sharing.shareAsync(recipe.tableImageFile, { mimeType: 'image/png', UTI: 'public.png' })
  }

  const properties: [SFSymbol, string, string][] = []
  if (recipe.totalTime) properties.push(['clock', 'Time', recipe.totalTime])
  if (recipe.servings) properties.push(['person.2', 'Serves', recipe.servings])
  properties.push(['play.rectangle', 'Source', author ? `${platform} · ${author}` : platform])

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 52, paddingBottom: insets.bottom + 48 }}>
        <View style={styles.page}>
          {recipe.coverFile ? <Image source={{ uri: recipe.coverFile }} style={styles.cover} contentFit="cover" /> : null}

          <Text style={[type.title, styles.title]}>{recipe.title}</Text>
          {recipe.summary ? <Text style={[type.body, styles.summary]}>{recipe.summary}</Text> : null}

          <View style={styles.properties}>
            {properties.map(([icon, label, value]) => (
              <View key={label} style={styles.property}>
                <View style={styles.propertyLabel}>
                  <SymbolView name={icon} size={14} tintColor={colors.tertiary} />
                  <Text style={type.subhead}>{label}</Text>
                </View>
                <Text style={[type.body, styles.propertyValue]} numberOfLines={1}>
                  {value}
                </Text>
              </View>
            ))}
          </View>

          {!recipe.isRecipe ? (
            <View style={styles.notice}>
              <SymbolView name="info.circle" size={16} tintColor={colors.secondary} />
              <Text style={[type.subhead, { flex: 1 }]}>
                This video doesn’t give ingredients or steps (often “recipe in bio”). Its caption and transcript are
                saved below.
              </Text>
            </View>
          ) : null}

          {recipe.ingredients.length ? (
            <Section title="Ingredients" count={recipe.ingredients.length}>
              {groupIngredients(recipe.ingredients).map(([group, items]) => (
                <View key={group || '_'}>
                  {group ? <Text style={[type.section, styles.group]}>{group}</Text> : null}
                  {items.map((item, i) => (
                    <View key={i} style={styles.line}>
                      <Text style={[styles.qty, !item.quantity && styles.qtyEmpty]}>{item.quantity || '—'}</Text>
                      <Text style={[type.body, { flex: 1 }]}>
                        {item.item}
                        {item.note ? <Text style={{ color: colors.secondary }}>, {item.note}</Text> : null}
                      </Text>
                    </View>
                  ))}
                </View>
              ))}
            </Section>
          ) : null}

          {recipe.products.length ? (
            <Section title="Products & tools" count={recipe.products.length}>
              {recipe.products.map((product, i) => (
                <View key={i} style={[styles.line, styles.lineCenter]}>
                  <SymbolView name={PRODUCT[product.kind].icon} size={15} tintColor={colors.secondary} style={styles.lineIcon} />
                  <View style={{ flex: 1 }}>
                    <Text style={type.body}>{product.name}</Text>
                    {product.note ? <Text style={type.subhead}>{product.note}</Text> : null}
                  </View>
                  <Text style={[type.subhead, { color: colors.tertiary }]}>{PRODUCT[product.kind].label}</Text>
                </View>
              ))}
            </Section>
          ) : null}

          {recipe.instructions.length ? (
            <Section title="Steps" count={recipe.instructions.length}>
              {recipe.instructions.map((step, i) => (
                <View key={i} style={styles.step}>
                  <View style={styles.stepBadge}>
                    <Text style={styles.stepNumber}>{i + 1}</Text>
                  </View>
                  <Text style={[type.body, { flex: 1, lineHeight: 22 }]}>{step}</Text>
                </View>
              ))}
            </Section>
          ) : null}

          {recipe.tips.length ? (
            <Section title="Tips" count={recipe.tips.length}>
              {recipe.tips.map((tip, i) => (
                <View key={i} style={[styles.line, { gap: 10 }]}>
                  <SymbolView name="lightbulb" size={15} tintColor={colors.secondary} style={styles.lineIcon} />
                  <Text style={[type.body, { flex: 1 }]}>{tip}</Text>
                </View>
              ))}
            </Section>
          ) : null}

          {recipe.table.length ? (
            <Section title="Engineer’s table">
              <EngineerTable rows={recipe.table} />
              {recipe.tableImageFile ? (
                <Pressable style={({ pressed }) => [styles.primary, pressed && { opacity: 0.8 }]} onPress={shareTable}>
                  <SymbolView name="square.and.arrow.up" size={15} weight="semibold" tintColor={colors.onAccent} />
                  <Text style={styles.primaryText}>Share table image</Text>
                </Pressable>
              ) : null}
            </Section>
          ) : null}

          {recipe.tags.length ? (
            <View style={styles.tags}>
              {recipe.tags.map((tag) => (
                <Text key={tag} style={styles.tag}>
                  {tag}
                </Text>
              ))}
            </View>
          ) : null}

          <View style={styles.actions}>
            <ActionRow icon="arrow.up.right.square" label={`Open on ${platform}`} onPress={() => Linking.openURL(recipe.sourceUrl)} />
            <ActionRow
              icon="text.quote"
              label="Caption & transcript"
              onPress={() => setShowSource((v) => !v)}
              chevron={showSource ? 'chevron.up' : 'chevron.down'}
            />
            {showSource ? (
              <View style={styles.source}>
                <Text style={[type.section, { marginBottom: 4 }]}>Caption</Text>
                <Text style={type.subhead}>{recipe.caption || '—'}</Text>
                <Text style={[type.section, { marginTop: 14, marginBottom: 4 }]}>Transcript</Text>
                <Text style={type.subhead}>{recipe.transcript || '—'}</Text>
              </View>
            ) : null}
            <ActionRow icon="trash" label="Delete recipe" onPress={remove} destructive />
          </View>
          <Text style={styles.footnote}>
            Saved {new Date(recipe.createdAt).toLocaleDateString()} · ${recipe.costUsd.toFixed(4)}
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.topBar, { paddingTop: insets.top }]}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
          accessibilityLabel="Back"
          hitSlop={8}
        >
          <SymbolView name="chevron.left" size={17} weight="semibold" tintColor={colors.accent} />
          <Text style={styles.backText}>Recipes</Text>
        </Pressable>
      </View>
    </View>
  )
}

function Section({ title, count, children }: { title: string; count?: number; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Text style={type.headline}>{title}</Text>
        {count ? <Text style={styles.count}>{count}</Text> : null}
      </View>
      {children}
    </View>
  )
}

function ActionRow({
  icon,
  label,
  onPress,
  destructive,
  chevron = 'chevron.right'
}: {
  icon: SFSymbol
  label: string
  onPress: () => void
  destructive?: boolean
  chevron?: SFSymbol
}) {
  const tint = destructive ? colors.danger : colors.label
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.action, pressed && { opacity: 0.6 }]}>
      <SymbolView name={icon} size={16} tintColor={tint} />
      <Text style={[type.body, { flex: 1, color: tint }]}>{label}</Text>
      {destructive ? null : <SymbolView name={chevron} size={12} weight="semibold" tintColor={colors.tertiary} />}
    </Pressable>
  )
}

function groupIngredients(ingredients: Ingredient[]): [string, Ingredient[]][] {
  const groups = new Map<string, Ingredient[]>()
  for (const item of ingredients) {
    const key = item.group || ''
    groups.set(key, [...(groups.get(key) || []), item])
  }
  return [...groups.entries()]
}

const styles = StyleSheet.create({
  missing: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', gap: 10 },
  page: { paddingHorizontal: 20 },
  cover: { width: '100%', aspectRatio: 16 / 10, borderRadius: radius.lg, backgroundColor: colors.fill, marginBottom: 20 },
  title: { marginBottom: 6 },
  summary: { color: colors.secondary },
  properties: {
    marginTop: 18,
    borderTopWidth: hairline,
    borderBottomWidth: hairline,
    borderColor: colors.separator,
    paddingVertical: 6
  },
  property: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  propertyLabel: { width: 96, flexDirection: 'row', alignItems: 'center', gap: 8 },
  propertyValue: { flex: 1, fontVariant: ['tabular-nums'] },
  notice: { flexDirection: 'row', gap: 10, marginTop: 18, backgroundColor: colors.fill, borderRadius: radius.md, padding: 12 },
  section: { marginTop: 32 },
  sectionHead: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 6 },
  count: { fontSize: 13, color: colors.tertiary, fontVariant: ['tabular-nums'] },
  group: { marginTop: 14, marginBottom: 2 },
  line: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: hairline, borderBottomColor: colors.separator },
  lineCenter: { alignItems: 'center', gap: 10 },
  lineIcon: { width: 18, height: 18, marginTop: 2 },
  qty: { width: 76, fontSize: 15, fontWeight: '600', color: colors.label, fontVariant: ['tabular-nums'] },
  qtyEmpty: { color: colors.tertiary, fontWeight: '400' },
  step: { flexDirection: 'row', gap: 12, paddingVertical: 8 },
  stepBadge: {
    width: 22,
    height: 22,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1
  },
  stepNumber: { fontSize: 12, fontWeight: '600', color: colors.secondary, fontVariant: ['tabular-nums'] },
  primary: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: 9,
    paddingHorizontal: 14
  },
  primaryText: { color: colors.onAccent, fontWeight: '600', fontSize: 14 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 28 },
  tag: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.secondary,
    backgroundColor: colors.fill,
    borderRadius: radius.sm,
    paddingVertical: 3,
    paddingHorizontal: 8,
    overflow: 'hidden'
  },
  actions: { marginTop: 28, borderTopWidth: hairline, borderTopColor: colors.separator },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: hairline,
    borderBottomColor: colors.separator
  },
  source: { backgroundColor: colors.fill, borderRadius: radius.md, padding: 14, marginVertical: 10 },
  footnote: { fontSize: 12, color: colors.tertiary, marginTop: 14, fontVariant: ['tabular-nums'] },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.bg },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 44, paddingHorizontal: 12, alignSelf: 'flex-start' },
  backText: { fontSize: 17, color: colors.accent }
})
