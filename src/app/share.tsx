// Where shares land: recipegrabber://share?text=<what Instagram or YouTube shared>.
// Runs the pipeline with live progress, draws the engineer's table and
// captures it as an image, stores everything, then opens the recipe.
import * as Haptics from 'expo-haptics'
import { router, useLocalSearchParams } from 'expo-router'
import { SymbolView } from 'expo-symbols'
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { captureRef } from 'react-native-view-shot'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { buildRecipe, STEPS, supportedLinkIn, type Step } from '../lib/pipeline'
import type { Recipe } from '../lib/recipe'
import { useSettings } from '../lib/settings'
import { saveRecipe, storeTableImage } from '../lib/storage'
import { EngineerTable, type TableHandle } from '../ui/EngineerTable'
import { colors, hairline, radius, type } from '../ui/theme'

const TABLE_WIDTH = 390

export default function Share() {
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ text?: string; subject?: string }>()
  const { mock, ready } = useSettings()
  const [step, setStep] = useState<Step | null>(null)
  const [done, setDone] = useState<Step[]>([])
  const [error, setError] = useState('')
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const started = useRef<string | null>(null)
  const tableRef = useRef<TableHandle>(null)
  const captured = useRef(false)
  const [attempt, setAttempt] = useState(0)

  const shared = [params.text, params.subject].filter(Boolean).join(' ')
  const url = supportedLinkIn(shared)

  const advance = (next: Step) => {
    setStep((previous) => {
      if (previous) setDone((list) => (list.includes(previous) ? list : [...list, previous]))
      return next
    })
  }

  const finish = async (final: Recipe) => {
    advance('save')
    await saveRecipe(final)
    setDone(STEPS.map((s) => s.key))
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    setTimeout(() => router.replace(`/recipe/${final.id}`), 350)
  }

  useEffect(() => {
    const key = `${url}#${attempt}`
    if (!ready || !url || started.current === key) return
    started.current = key
    captured.current = false
    setError('')
    setDone([])
    buildRecipe(url, { mock, onStep: advance })
      .then((built) => {
        if (built.table.length) {
          advance('image')
          setRecipe(built) // renders the table; onLayout captures it
        } else {
          finish(built)
        }
      })
      .catch((err: Error) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
        setError(err.message || String(err))
      })
  }, [ready, url, mock, attempt])

  const captureTable = async () => {
    if (!recipe || captured.current || !tableRef.current) return
    captured.current = true
    let final = recipe
    try {
      // Let the layout settle for a frame before the snapshot.
      await new Promise((resolve) => requestAnimationFrame(resolve))
      const tmp = await captureRef(tableRef, { format: 'png', quality: 1, result: 'tmpfile' })
      final = { ...recipe, tableImageFile: storeTableImage(recipe.id, tmp) }
    } catch (err) {
      console.warn('table image failed', err)
    }
    finish(final)
  }

  const retry = () => {
    setStep(null)
    setRecipe(null)
    setAttempt((n) => n + 1)
  }

  if (!url) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + 40 }]}>
        <Text style={styles.title}>That link isn’t supported</Text>
        <Text style={styles.body}>
          Recipe Grabber reads Instagram reels and posts, YouTube videos and Shorts. Share one from the app, or paste its link.
        </Text>
        {shared ? <Text style={styles.shared} numberOfLines={4}>{shared}</Text> : null}
        <Pressable style={styles.button} onPress={() => router.replace('/')}>
          <Text style={styles.buttonText}>Back to recipes</Text>
        </Pressable>
      </View>
    )
  }

  return (
    <ScrollView
      style={styles.screenScroll}
      contentContainerStyle={{ paddingTop: insets.top + 28, paddingBottom: insets.bottom + 40, paddingHorizontal: 20 }}
    >
      <Text style={styles.title}>{error ? 'Couldn’t make a recipe' : 'Making your recipe'}</Text>
      <Text style={styles.link} numberOfLines={1}>
        {url.replace(/^https:\/\/(www\.)?/, '')}
        {mock ? '  ·  mock data' : ''}
      </Text>

      <View style={styles.steps}>
        {STEPS.map(({ key, label }) => {
          const isDone = done.includes(key)
          const isActive = step === key && !isDone && !error
          const failed = step === key && !!error
          return (
            <View key={key} style={styles.stepRow}>
              <View style={styles.icon}>
                {isActive ? (
                  <ActivityIndicator size="small" color={colors.secondary} />
                ) : isDone ? (
                  <SymbolView name="checkmark.circle.fill" size={19} tintColor={colors.done} />
                ) : failed ? (
                  <SymbolView name="exclamationmark.circle.fill" size={19} tintColor={colors.danger} />
                ) : (
                  <SymbolView name="circle" size={19} tintColor={colors.tertiary} />
                )}
              </View>
              <Text style={[styles.stepLabel, (isDone || isActive) && styles.stepLabelOn]}>{label}</Text>
            </View>
          )
        })}
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable style={styles.button} onPress={retry}>
              <Text style={styles.buttonText}>Try again</Text>
            </Pressable>
            <Pressable style={[styles.button, styles.buttonGhost]} onPress={() => router.replace('/')}>
              <Text style={[styles.buttonText, { color: colors.label }]}>Back to recipes</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {recipe ? (
        <View style={styles.preview}>
          <EngineerTable
            ref={tableRef}
            rows={recipe.table}
            title={recipe.title}
            width={TABLE_WIDTH}
          />
          <View onLayout={captureTable} />
        </View>
      ) : null}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
  screenScroll: { flex: 1, backgroundColor: colors.bg },
  title: type.title,
  body: { ...type.body, color: colors.secondary, marginTop: 8 },
  shared: { ...type.subhead, marginTop: 16, backgroundColor: colors.fill, padding: 12, borderRadius: radius.md },
  link: { ...type.subhead, marginTop: 4 },
  steps: { marginTop: 28, borderTopWidth: hairline, borderTopColor: colors.separator },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: hairline,
    borderBottomColor: colors.separator
  },
  icon: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  stepLabel: { fontSize: 15, color: colors.tertiary, flex: 1 },
  stepLabelOn: { color: colors.label },
  errorBox: { marginTop: 20, backgroundColor: colors.fill, borderRadius: radius.md, padding: 14 },
  errorText: { fontSize: 14, lineHeight: 20, color: colors.danger },
  button: { backgroundColor: colors.accent, borderRadius: radius.md, paddingVertical: 9, paddingHorizontal: 14, alignSelf: 'flex-start', marginTop: 14 },
  buttonGhost: { backgroundColor: colors.bg, borderWidth: hairline, borderColor: colors.border },
  buttonText: { color: colors.onAccent, fontWeight: '600', fontSize: 14 },
  preview: { marginTop: 28, alignItems: 'center' }
})
