// Saved recipes, newest first. Also: paste a reel link by hand, and mock mode.
import { Image } from 'expo-image'
import { router, useFocusEffect } from 'expo-router'
import { SymbolView } from 'expo-symbols'
import { useCallback, useRef, useState, type ComponentRef } from 'react'
import { FlatList, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { MOCK_SHARE_URL } from '../lib/mock'
import { supportedLinkIn } from '../lib/pipeline'
import type { Recipe } from '../lib/recipe'
import { useSettings } from '../lib/settings'
import { listRecipes } from '../lib/storage'
import { colors, hairline, radius, type } from '../ui/theme'

export default function Home() {
  const insets = useSafeAreaInsets()
  const { mock, setMock } = useSettings()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [link, setLink] = useState('')
  const [error, setError] = useState('')
  const input = useRef<ComponentRef<typeof TextInput>>(null)

  useFocusEffect(
    useCallback(() => {
      listRecipes().then(setRecipes)
    }, [])
  )

  const grab = () => {
    const url = supportedLinkIn(link) || (mock && !link.trim() ? MOCK_SHARE_URL : null)
    if (!url) {
      setError('Paste an Instagram reel or a YouTube video link.')
      return
    }
    setError('')
    setLink('')
    router.push({ pathname: '/share', params: { text: url } })
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 }}
      data={recipes}
      keyExtractor={(recipe) => recipe.id}
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={type.largeTitle}>Recipes</Text>
            <View style={styles.mockRow}>
              <Text style={type.subhead}>Mock</Text>
              <Switch
                value={mock}
                onValueChange={setMock}
                trackColor={{ true: colors.accent }}
                style={styles.switch}
                accessibilityLabel="Use mock data"
              />
            </View>
          </View>

          <View style={[styles.field, error ? styles.fieldError : null]}>
            <SymbolView name="link" size={15} tintColor={colors.tertiary} />
            <TextInput
              ref={input}
              value={link}
              onChangeText={(text) => {
                setLink(text)
                if (error) setError('')
              }}
              placeholder={mock ? 'Reel link, or empty for the sample' : 'Paste an Instagram or YouTube link'}
              placeholderTextColor={colors.tertiary}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="go"
              onSubmitEditing={grab}
              style={styles.input}
            />
            <Pressable
              onPress={grab}
              style={({ pressed }) => [styles.grab, pressed && { opacity: 0.75 }]}
              accessibilityLabel="Grab recipe"
            >
              <Text style={styles.grabText}>Grab</Text>
            </Pressable>
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}

          {recipes.length ? (
            <Text style={[type.section, styles.sectionLabel]}>
              {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <SymbolView name="fork.knife" size={22} tintColor={colors.tertiary} />
          <Text style={[type.headline, { marginTop: 12 }]}>No recipes yet</Text>
          <Text style={[type.subhead, styles.emptyText]}>
            In Instagram or YouTube, tap Share on a video and choose Recipe Grabber.
          </Text>
          <Pressable onPress={() => input.current?.focus()} style={({ pressed }) => [styles.secondaryButton, pressed && { opacity: 0.7 }]}>
            <Text style={type.headline}>Paste a link</Text>
          </Pressable>
        </View>
      }
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      renderItem={({ item }) => <RecipeRow recipe={item} />}
    />
  )
}

function RecipeRow({ recipe }: { recipe: Recipe }) {
  const meta = recipe.isRecipe
    ? [recipe.totalTime, recipe.servings && `Serves ${recipe.servings}`, recipe.ingredients.length && `${recipe.ingredients.length} ingredients`]
        .filter(Boolean)
        .join(' · ')
    : 'No full recipe in this post'
  return (
    <Pressable
      onPress={() => router.push(`/recipe/${recipe.id}`)}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.fill }]}
    >
      {recipe.coverFile ? (
        <Image source={{ uri: recipe.coverFile }} style={styles.thumb} contentFit="cover" transition={120} />
      ) : (
        <View style={[styles.thumb, styles.thumbEmpty]}>
          <SymbolView name="photo" size={18} tintColor={colors.tertiary} />
        </View>
      )}
      <View style={styles.rowText}>
        <Text style={type.headline} numberOfLines={2}>
          {recipe.title}
        </Text>
        <Text style={[type.subhead, styles.meta]} numberOfLines={1}>
          {meta}
        </Text>
      </View>
      <SymbolView name="chevron.right" size={13} weight="semibold" tintColor={colors.tertiary} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  mockRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  switch: { transform: [{ scale: 0.8 }] },
  field: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.fill,
    borderRadius: radius.md,
    paddingLeft: 12,
    paddingRight: 4,
    height: 44,
    borderWidth: 1,
    borderColor: 'transparent'
  },
  fieldError: { borderColor: colors.danger },
  input: { flex: 1, fontSize: 15, color: colors.label, height: '100%' },
  grab: { backgroundColor: colors.accent, borderRadius: 7, paddingHorizontal: 14, height: 34, justifyContent: 'center' },
  grabText: { color: colors.onAccent, fontWeight: '600', fontSize: 14 },
  error: { color: colors.danger, fontSize: 13, marginTop: 8 },
  sectionLabel: { marginTop: 28, marginBottom: 6, fontVariant: ['tabular-nums'] },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 10 },
  thumb: { width: 52, height: 52, borderRadius: radius.sm + 2, backgroundColor: colors.fill },
  thumbEmpty: { alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, gap: 2 },
  meta: { fontVariant: ['tabular-nums'] },
  separator: { height: hairline, backgroundColor: colors.separator, marginLeft: 84 },
  empty: { alignItems: 'center', marginTop: 120, paddingHorizontal: 40 },
  emptyText: { textAlign: 'center', marginTop: 4 },
  secondaryButton: {
    marginTop: 16,
    backgroundColor: colors.fill,
    borderRadius: radius.md,
    paddingVertical: 9,
    paddingHorizontal: 14
  }
})
