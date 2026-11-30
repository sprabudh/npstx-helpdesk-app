import { MigrationInterface, QueryRunner } from 'typeorm';

type Condition = Record<string, unknown>;

interface FieldRow {
  hd: string;
  cat: string;
  key: string;
  label: string;
  type: string;
  options: string[] | null;
  placeholder: string | null;
  hint: string | null;
  min: number | null;
  pattern: string | null;
  patternFlags: string | null;
  patternMessage: string | null;
  defaultValue: string | null;
  required: boolean | Condition;
  showWhen: Condition | null;
  validation: Condition | null;
  custom: boolean;
  sortOrder: number;
}

export class CustomFields1763500000000 implements MigrationInterface {
  name = 'CustomFields1763500000000';

  private coreFields(): Record<string, string[]> {
    const core = ['Category', 'Sub-category', 'Title', 'Description', 'Location', 'Manager CC and followers', 'Attachments'];
    return { HR: [...core], LND: [...core], SF: [...core], IT: [...core], ADM: [...core] };
  }

  private oldCoreFields(): Record<string, string[]> {
    return {
      HR: ['Category', 'Sub-category', 'Title', 'Description', 'Location', 'Manager CC and followers', 'Attachments'],
      LND: ['Request type', 'Category', 'Sub-category', 'Platform / learning source', 'Course name / learning item', 'Session date and time (sessions)', 'Business justification (course requests)', 'Problem details (portal problems)', 'Device and browser', 'Title', 'Description', 'CC colleagues', 'Attachments'],
      SF: ['Type', 'Reason', 'Account name', 'Opportunity ID', 'Record link or ID', 'Business need and impact (enhancements)', 'Subject', 'Description', 'CC colleagues', 'Attachments'],
      IT: ['Category', 'Sub-category', 'Title', 'Description', 'CC colleagues', 'Attachments', 'Related ticket'],
      ADM: ['Category', 'Sub-category', 'Title', 'Description', 'CC colleagues', 'Attachments', 'Related ticket'],
    };
  }

  private field(hd: string, cat: string, key: string, label: string, type: string, sortOrder: number, opts: Partial<FieldRow> = {}): FieldRow {
    return {
      hd, cat, key, label, type, sortOrder,
      options: null, placeholder: null, hint: null, min: null, pattern: null,
      patternFlags: null, patternMessage: null, defaultValue: null,
      required: false, showWhen: null, validation: null, custom: true,
      ...opts,
    };
  }

  private definitions(): FieldRow[] {
    const learningSources = ['LinkedIn Learning', 'Internal course', 'Skillup Lounge', 'Instructor-led training session'];
    const needSource = new Set(['CONTENT', 'CERT', 'SESSION', 'ACCESS', 'ENROL']);
    const lndCats: [string, boolean][] = [
      ['COURSE', true], ['ACCESS', false], ['ENROL', false], ['CONTENT', false],
      ['CERT', false], ['SESSION', false], ['REPORTS', false], ['FEEDBACK', false], ['OTHER', false],
    ];
    const sfCats: [string, boolean, boolean][] = [
      ['ACCESS', false, false], ['DATA', true, false], ['REPORTS', false, false],
      ['LEADS', false, false], ['INTEG', false, false], ['ENH', false, true],
      ['DEFECT', false, false], ['HOWTO', false, false], ['OTHER', false, false],
    ];
    const rows: FieldRow[] = [this.field('LND', 'ALL', 'reqType', 'Request type', 'select', 200, {
      required: true, options: ['course', 'portal', 'Course request', 'Portal problem'],
    })];
    let n = 201;
    for (const [cat, course] of lndCats) {
      rows.push(this.field('LND', cat, 'learningItem', 'Course name / learning item', 'text', n++, {
        required: course, placeholder: 'e.g. Kubernetes Essentials',
      }));
      if (course) {
        rows.push(this.field('LND', cat, 'learningSource', 'Platform / learning source', 'select', n++, {
          required: true, options: learningSources,
        }));
        rows.push(this.field('LND', cat, 'justification', 'Business justification', 'textarea', n++, {
          required: true, placeholder: 'Why do you need this course?',
        }));
      } else {
        if (needSource.has(cat)) rows.push(this.field('LND', cat, 'learningSource', 'Platform / learning source', 'select', n++, {
          required: true, options: learningSources,
        }));
        rows.push(this.field('LND', cat, 'problem', 'Problem details', 'textarea', n++, {
          required: true, placeholder: 'Page, error message, steps to repeat',
        }));
        rows.push(this.field('LND', cat, 'device', 'Device and browser', 'text', n++, {
          placeholder: 'e.g. Chrome 130 · Windows 11',
        }));
        if (cat === 'SESSION') rows.push(this.field('LND', cat, 'sessionAt', 'Session date and time', 'datetime-local', n++, { required: true }));
      }
    }
    let s = 300;
    for (const [cat, needsRecord, needsImpact] of sfCats) {
      rows.push(this.field('SF', cat, 'account', 'Account name', 'text', s++, {
        placeholder: 'e.g. Kestrel Logistics Pvt Ltd',
      }));
      rows.push(this.field('SF', cat, 'oppId', 'Opportunity ID', 'text', s++, {
        pattern: '^006[A-Za-z0-9]{12}([A-Za-z0-9]{3})?$',
        patternMessage: 'Opportunity IDs start with 006 and have 15 or 18 characters.',
        placeholder: '006… (15 or 18 characters)',
      }));
      rows.push(this.field('SF', cat, 'record', 'Record link or ID', 'text', s++, {
        required: needsRecord, placeholder: 'Paste the Salesforce record URL or ID',
      }));
      if (needsImpact) rows.push(this.field('SF', cat, 'impact', 'Business need and impact', 'textarea', s++, {
        required: true, placeholder: 'Who needs it, and what it unblocks',
      }));
    }
    rows.push(this.field('IT', 'ALL', 'related', 'Related ticket', 'text', 200, { placeholder: 'e.g. IT-000123' }));
    rows.push(this.field('ADM', 'ALL', 'related', 'Related ticket', 'text', 200, { placeholder: 'e.g. ADM-000123' }));
    return rows;
  }

  private locationRows(): FieldRow[] {
    const options = ['Mumbai HQ', 'Pune', 'Bengaluru', 'Remote'];
    return [
      this.field('IT', 'HW', 'location', 'Location', 'select', 4, { required: true, options, custom: false }),
      this.field('IT', 'NET', 'location', 'Location', 'select', 1, { required: true, options, custom: false }),
      this.field('ADM', 'TRANS', 'location', 'Location', 'select', 0, { required: true, options, custom: false }),
    ];
  }

  private json(value: unknown): string | null {
    return value === null || value === undefined ? null : JSON.stringify(value);
  }

  private async insert(q: QueryRunner, f: FieldRow): Promise<void> {
    await q.query(
      `INSERT INTO form_fields
        (helpdesk, category_key, field_key, label, type, options, placeholder, hint, min_value,
         pattern, pattern_flags, pattern_message, default_value, required_rule, show_when,
         validation, is_custom, active, sort_order)
       SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
       WHERE NOT EXISTS (SELECT 1 FROM form_fields WHERE helpdesk = ? AND category_key = ? AND field_key = ?)`,
      [
        f.hd, f.cat, f.key, f.label, f.type, this.json(f.options), f.placeholder, f.hint, f.min,
        f.pattern, f.patternFlags, f.patternMessage, f.defaultValue, this.json(f.required),
        this.json(f.showWhen), this.json(f.validation), f.custom ? 1 : 0, 1, f.sortOrder,
        f.hd, f.cat, f.key,
      ],
    );
  }

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`DELETE FROM form_fields WHERE helpdesk IN ('IT','ADM') AND category_key IN ('HW','NET','TRANS') AND field_key = 'location' AND is_custom = 0`);
    await q.query(`UPDATE form_fields SET is_custom = 1 WHERE helpdesk IN ('IT','ADM') AND is_custom = 0`);
    await q.query(`UPDATE settings SET value = ? WHERE setting_key = 'coreFields'`, [JSON.stringify(this.coreFields())]);
    await q.query(`UPDATE settings SET value = JSON_SET(value, '$.textarea', 'Long text', '$.person', 'Person') WHERE setting_key = 'fieldTypes'`);
    for (const f of this.definitions()) await this.insert(q, f);
  }

  public async down(q: QueryRunner): Promise<void> {
    for (const f of this.definitions()) {
      await q.query(`DELETE FROM form_fields WHERE helpdesk = ? AND category_key = ? AND field_key = ?`, [f.hd, f.cat, f.key]);
    }
    await q.query(`UPDATE form_fields SET is_custom = 0 WHERE helpdesk IN ('IT','ADM') AND sort_order < 100`);
    await q.query(`UPDATE settings SET value = ? WHERE setting_key = 'coreFields'`, [JSON.stringify(this.oldCoreFields())]);
    await q.query(`UPDATE settings SET value = JSON_REMOVE(value, '$.textarea', '$.person') WHERE setting_key = 'fieldTypes'`);
    for (const f of this.locationRows()) await this.insert(q, f);
  }
}
