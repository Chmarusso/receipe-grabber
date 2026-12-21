// The Cooking-for-Engineers table: ingredients on the left, grouped under the
// action that uses them, which spans their rows on the right.
import type { ComponentRef, Ref } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { t } from '../lib/i18n'
import type { TableRow } from '../lib/recipe'
import { colors, hairline, radius } from './theme'

type Group = { action: string; items: { quantity: string; ingredient: string }[] }
type Block = { kind: 'section'; title: string } | { kind: 'group'; group: Group }

export function groupRows(rows: TableRow[]): Block[] {
  const blocks: Block[] = []
  let current: Group | null = null
  for (const row of rows) {
    if (row.header) {
      blocks.push({ kind: 'section', title: row.action })
      current = null
      continue
    }
    const item = row.ingredient || row.quantity ? { quantity: row.quantity, ingredient: row.ingredient } : null
    if (row.action || !current) {
      current = { action: row.action, items: item ? [item] : [] }
      blocks.push({ kind: 'group', group: current })
    } else if (item) {
      current.items.push(item)
    }
  }
  return blocks
}

export type TableHandle = ComponentRef<typeof View>

type Props = { rows: TableRow[]; title?: string; width?: number; ref?: Ref<TableHandle> }

export function EngineerTable({ rows, title, width, ref }: Props) {
  const blocks = groupRows(rows)
  return (
    <View ref={ref} collapsable={false} style={[title ? styles.sheet : null, width ? { width } : null]}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      <View style={styles.table}>
        <View style={[styles.row, styles.headRow]}>
          <View style={[styles.left, styles.itemRow]}>
            <Text style={[styles.head, styles.qty]}>{t.tableHead.qty}</Text>
            <Text style={[styles.head, styles.ingredient]}>{t.tableHead.ingredient}</Text>
          </View>
          <Text style={[styles.head, styles.action]}>{t.tableHead.step}</Text>
        </View>
        {blocks.map((block, index) =>
          block.kind === 'section' ? (
            <View key={index} style={styles.section}>
              <Text style={styles.sectionText}>{block.title}</Text>
            </View>
          ) : (
            <View key={index} style={styles.row}>
              <View style={styles.left}>
                {block.group.items.map((item, i) => (
                  <View key={i} style={[styles.itemRow, i > 0 && styles.itemDivider]}>
                    <Text style={[styles.cell, styles.qty, styles.qtyText]}>{item.quantity}</Text>
                    <Text style={[styles.cell, styles.ingredient]}>{item.ingredient}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.actionCell}>
                <Text style={styles.actionText}>{block.group.action}</Text>
              </View>
            </View>
          )
        )}
      </View>
      {title ? <Text style={styles.footer}>Recipe Grabber</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  sheet: { backgroundColor: colors.bg, padding: 16 },
  title: { fontSize: 20, lineHeight: 25, fontWeight: '700', color: colors.label, marginBottom: 12 },
  table: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, overflow: 'hidden' },
  row: { flexDirection: 'row', borderTopWidth: hairline, borderTopColor: colors.border },
  headRow: { borderTopWidth: 0, backgroundColor: colors.fill },
  head: { fontSize: 12, fontWeight: '600', color: colors.secondary, paddingVertical: 7, paddingHorizontal: 10 },
  section: { borderTopWidth: hairline, borderTopColor: colors.border, paddingTop: 10, paddingBottom: 6, paddingHorizontal: 10 },
  sectionText: { fontSize: 13, fontWeight: '600', color: colors.label },
  left: { flex: 60, borderRightWidth: hairline, borderRightColor: colors.border },
  itemRow: { flexDirection: 'row' },
  itemDivider: { borderTopWidth: hairline, borderTopColor: colors.separator },
  cell: { fontSize: 13, color: colors.label, paddingVertical: 7, paddingHorizontal: 10 },
  qty: { width: 84 },
  qtyText: { fontWeight: '600', fontVariant: ['tabular-nums'] },
  ingredient: { flex: 1 },
  action: { flex: 40 },
  actionCell: { flex: 40, justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 7 },
  actionText: { fontSize: 13, lineHeight: 18, color: colors.secondary },
  footer: { marginTop: 10, fontSize: 11, color: colors.tertiary, textAlign: 'right' }
})
