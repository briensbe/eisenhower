import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ImportanceLevel,
  UrgencyLevel,
  IMPORTANCE_LEVELS,
  URGENCY_LEVELS,
  Task,
} from '../../models/task.model';

export interface TaskFormData {
  title: string;
  importance: ImportanceLevel;
  urgency: UrgencyLevel;
}

@Component({
  selector: 'app-task-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="onOverlayClick($event)">
      <div class="modal">
        <div class="modal-header">
          <h2>{{ editTask ? 'Modifier la tâche' : 'Nouvelle tâche' }}</h2>
          <button class="modal-close" (click)="close.emit()">×</button>
        </div>

        <div class="form-group">
          <label for="task-title">Titre</label>
          <input
            id="task-title"
            type="text"
            [(ngModel)]="title"
            placeholder="Que devez-vous faire ?"
            (keydown.enter)="onSubmit()"
            autofocus
          />
        </div>

        <div class="form-group">
          <label>Importance</label>
          <div class="level-selector">
            @for (level of importanceLevels; track level) {
              <button
                class="level-btn importance-btn"
                [class.active]="importance === level"
                [attr.data-level]="level"
                (click)="importance = level"
              >
                {{ level }}
              </button>
            }
          </div>
          <div class="level-hint">
            {{ getImportanceHint(importance) }}
          </div>
        </div>

        <div class="form-group">
          <label>Urgence</label>
          <div class="level-selector">
            @for (level of urgencyLevels; track level) {
              <button
                class="level-btn urgency-btn"
                [class.active]="urgency === level"
                [attr.data-level]="level"
                (click)="urgency = level"
              >
                {{ level }}
              </button>
            }
          </div>
          <div class="level-hint">
            {{ getUrgencyHint(urgency) }}
          </div>
        </div>

        <div class="modal-actions">
          <button class="btn btn-secondary" (click)="close.emit()">Annuler</button>
          <button
            class="btn btn-primary"
            [disabled]="!title.trim()"
            (click)="onSubmit()"
          >
            {{ editTask ? 'Modifier' : 'Créer' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .level-selector {
        display: flex;
        gap: 8px;
      }

      .level-btn {
        flex: 1;
        padding: 12px 16px;
        border-radius: 10px;
        font-weight: 600;
        font-size: 16px;
        background: rgba(255, 255, 255, 0.04);
        color: #94a3b8;
        border: 2px solid rgba(255, 255, 255, 0.06);
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      }

      .level-btn:hover {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.12);
        color: #e2e8f0;
      }

      .level-btn.active {
        transform: scale(1.05);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      }

      /* Importance buttons */
      .importance-btn.active[data-level='A'] {
        background: rgba(239, 68, 68, 0.2);
        border-color: #ef4444;
        color: #fca5a5;
      }
      .importance-btn.active[data-level='B'] {
        background: rgba(249, 115, 22, 0.2);
        border-color: #f97316;
        color: #fdba74;
      }
      .importance-btn.active[data-level='C'] {
        background: rgba(234, 179, 8, 0.2);
        border-color: #eab308;
        color: #fde047;
      }
      .importance-btn.active[data-level='D'] {
        background: rgba(34, 197, 94, 0.2);
        border-color: #22c55e;
        color: #86efac;
      }

      /* Urgency buttons */
      .urgency-btn.active[data-level='0'] {
        background: rgba(239, 68, 68, 0.2);
        border-color: #ef4444;
        color: #fca5a5;
      }
      .urgency-btn.active[data-level='1'] {
        background: rgba(249, 115, 22, 0.2);
        border-color: #f97316;
        color: #fdba74;
      }
      .urgency-btn.active[data-level='2'] {
        background: rgba(234, 179, 8, 0.2);
        border-color: #eab308;
        color: #fde047;
      }
      .urgency-btn.active[data-level='3'] {
        background: rgba(34, 197, 94, 0.2);
        border-color: #22c55e;
        color: #86efac;
      }

      .level-hint {
        margin-top: 8px;
        font-size: 12px;
        color: #64748b;
        font-style: italic;
      }

      .modal-actions {
        display: flex;
        gap: 12px;
        justify-content: flex-end;
        margin-top: 28px;
      }

      .modal-actions .btn[disabled] {
        opacity: 0.4;
        cursor: not-allowed;
      }
    `,
  ],
})
export class TaskModalComponent {
  @Input() editTask: Task | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<TaskFormData>();

  importanceLevels = IMPORTANCE_LEVELS;
  urgencyLevels = URGENCY_LEVELS;

  title = '';
  importance: ImportanceLevel = 'B';
  urgency: UrgencyLevel = 1;

  ngOnInit() {
    if (this.editTask) {
      this.title = this.editTask.title;
      this.importance = this.editTask.importance;
      this.urgency = this.editTask.urgency;
    }
  }

  getImportanceHint(level: ImportanceLevel): string {
    const hints: Record<ImportanceLevel, string> = {
      A: 'Critique — impact majeur',
      B: 'Important — à ne pas négliger',
      C: 'Modéré — peut attendre un peu',
      D: 'Faible — nice to have',
    };
    return hints[level];
  }

  getUrgencyHint(level: UrgencyLevel): string {
    const hints: Record<UrgencyLevel, string> = {
      0: 'Immédiat — à faire maintenant',
      1: 'Urgent — dans les prochaines heures',
      2: 'Bientôt — dans les prochains jours',
      3: 'Peut attendre — pas de deadline proche',
    };
    return hints[level];
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.close.emit();
    }
  }

  onSubmit(): void {
    if (!this.title.trim()) return;
    this.save.emit({
      title: this.title.trim(),
      importance: this.importance,
      urgency: this.urgency,
    });
  }
}
