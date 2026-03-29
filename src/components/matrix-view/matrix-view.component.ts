import {
  Component,
  inject,
  ElementRef,
  ViewChildren,
  QueryList,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDrag, CdkDragEnd } from '@angular/cdk/drag-drop';
import { TaskService } from '../../services/task.service';
import {
  Task,
  ImportanceLevel,
  UrgencyLevel,
  IMPORTANCE_LEVELS,
  URGENCY_LEVELS,
  criticalityScore,
  taskCode,
} from '../../models/task.model';

interface CellInfo {
  importance: ImportanceLevel;
  urgency: UrgencyLevel;
  label: string;
  color: string;
  bgColor: string;
}

@Component({
  selector: 'app-matrix-view',
  standalone: true,
  imports: [CommonModule, CdkDrag],
  template: `
    <div class="matrix-container">
      <!-- Axis labels -->
      <div class="y-axis-label">
        <span>IMPORTANCE</span>
      </div>

      <div class="matrix-wrapper">
        <!-- X axis label top -->
        <div class="x-axis-label">
          <span class="axis-start">← Plus urgent</span>
          <span class="axis-end">Moins urgent →</span>
        </div>

        <!-- Importance labels + Grid -->
        <div class="matrix-with-labels">
          <!-- Row labels (importance) -->
          <div class="row-labels">
            @for (imp of importanceLevels; track imp) {
              <div class="row-label" [style.color]="getImportanceColor(imp)">
                {{ imp }}
              </div>
            }
          </div>

          <!-- The actual grid -->
          <div class="matrix-grid">
            @for (imp of importanceLevels; track imp) {
              @for (urg of urgencyLevels; track urg) {
                <div
                  class="matrix-cell"
                  [style.background]="getCellBg(imp, urg)"
                  [attr.data-cell]="imp + '-' + urg"
                  (drop)="onNativeDrop($event, imp, urg)"
                  (dragover)="onDragOver($event, imp, urg)"
                  (dragleave)="onDragLeave($event)"
                >
                  <!-- Cell label -->
                  <span class="cell-label">{{ imp }}-{{ urg }}</span>

                  <!-- Quadrant label for corner cells -->
                  @if (imp === 'A' && urg === 0) {
                    <span class="quadrant-label do">🔥 Faire</span>
                  }
                  @if (imp === 'A' && urg === 3) {
                    <span class="quadrant-label schedule">📅 Planifier</span>
                  }
                  @if (imp === 'D' && urg === 0) {
                    <span class="quadrant-label delegate">👥 Déléguer</span>
                  }
                  @if (imp === 'D' && urg === 3) {
                    <span class="quadrant-label eliminate">🗑️ Éliminer</span>
                  }

                  <!-- Tasks in this cell -->
                  @for (task of getTasksForCell(imp, urg); track task.id) {
                    <div
                      class="task-chip"
                      [style.left.px]="task.matrixOffset.x"
                      [style.top.px]="task.matrixOffset.y"
                      [style.borderColor]="getCellAccent(imp, urg)"
                      [title]="task.title"
                      cdkDrag
                      [cdkDragFreeDragPosition]="{ x: 0, y: 0 }"
                      (cdkDragEnded)="onDragEnded($event, task, imp, urg)"
                      draggable="true"
                      (dragstart)="onNativeDragStart($event, task)"
                    >
                      <span class="chip-code" [style.color]="getCellAccent(imp, urg)">
                        {{ task.importance }}-{{ task.urgency }}
                      </span>
                      <span class="chip-title">{{ task.title }}</span>
                    </div>
                  }
                </div>
              }
            }
          </div>

          <!-- Column labels (urgency) -->
          <div class="col-labels">
            @for (urg of urgencyLevels; track urg) {
              <div class="col-label" [style.color]="getUrgencyColor(urg)">
                {{ urg }}
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .matrix-container {
        display: flex;
        gap: 8px;
        height: 100%;
        padding: 16px;
      }

      .y-axis-label {
        display: flex;
        align-items: center;
        justify-content: center;
        writing-mode: vertical-rl;
        transform: rotate(180deg);
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.15em;
        color: #64748b;
        padding: 0 4px;
      }

      .matrix-wrapper {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
      }

      .x-axis-label {
        display: flex;
        justify-content: space-between;
        padding: 0 44px;
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: #64748b;
      }

      .matrix-with-labels {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .row-labels {
        position: absolute;
        left: -32px;
        top: 0;
        bottom: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .row-label {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 16px;
      }

      .matrix-with-labels {
        position: relative;
        padding-left: 36px;
      }

      .matrix-grid {
        flex: 1;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        grid-template-rows: repeat(4, 1fr);
        gap: 4px;
        min-height: 0;
      }

      .matrix-cell {
        position: relative;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.04);
        min-height: 120px;
        overflow: hidden;
        transition: all 0.2s ease;
      }

      .matrix-cell:hover {
        border-color: rgba(255, 255, 255, 0.12);
        box-shadow: inset 0 0 20px rgba(255, 255, 255, 0.02);
      }

      .matrix-cell.drag-over {
        border-color: rgba(99, 102, 241, 0.5) !important;
        box-shadow: inset 0 0 30px rgba(99, 102, 241, 0.1);
      }

      .cell-label {
        position: absolute;
        bottom: 6px;
        right: 8px;
        font-size: 10px;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.15);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        pointer-events: none;
      }

      .quadrant-label {
        position: absolute;
        top: 6px;
        font-size: 10px;
        font-weight: 500;
        padding: 2px 8px;
        border-radius: 6px;
        pointer-events: none;
        opacity: 0.7;
      }

      .quadrant-label.do {
        right: 8px;
        background: rgba(239, 68, 68, 0.15);
        color: #fca5a5;
      }

      .quadrant-label.schedule {
        left: 8px;
        background: rgba(59, 130, 246, 0.15);
        color: #93c5fd;
      }

      .quadrant-label.delegate {
        right: 8px;
        background: rgba(234, 179, 8, 0.15);
        color: #fde047;
      }

      .quadrant-label.eliminate {
        left: 8px;
        background: rgba(100, 116, 139, 0.15);
        color: #94a3b8;
      }

      /* ── Task chips ── */
      .task-chip {
        position: absolute;
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 5px 10px;
        border-radius: 8px;
        background: rgba(15, 23, 42, 0.85);
        backdrop-filter: blur(8px);
        border: 1px solid;
        cursor: grab;
        max-width: calc(100% - 20px);
        z-index: 10;
        transition: box-shadow 0.2s ease;
        user-select: none;
      }

      .task-chip:hover {
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
        z-index: 20;
      }

      .task-chip:active {
        cursor: grabbing;
      }

      .cdk-drag-preview {
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
      }

      .cdk-drag-placeholder {
        opacity: 0.3;
      }

      .cdk-drag-animating {
        transition: transform 200ms cubic-bezier(0, 0, 0.2, 1);
      }

      .chip-code {
        font-weight: 700;
        font-size: 11px;
        font-family: 'JetBrains Mono', monospace;
        flex-shrink: 0;
      }

      .chip-title {
        font-size: 12px;
        color: #cbd5e1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .col-labels {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 4px;
      }

      .col-label {
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 16px;
        padding: 6px 0;
      }
    `,
  ],
})
export class MatrixViewComponent {
  private readonly taskService = inject(TaskService);

  importanceLevels = IMPORTANCE_LEVELS;
  urgencyLevels = URGENCY_LEVELS;

  private draggedTask: Task | null = null;

  getTasksForCell(importance: ImportanceLevel, urgency: UrgencyLevel): Task[] {
    return this.taskService
      .activeTasks()
      .filter((t) => t.importance === importance && t.urgency === urgency);
  }

  getCellBg(importance: ImportanceLevel, urgency: UrgencyLevel): string {
    const score = criticalityScore(importance, urgency);
    // score ranges from 0 (A-0) to 6 (D-3)
    const colors: Record<number, string> = {
      0: 'rgba(239, 68, 68, 0.12)',   // A-0: red
      1: 'rgba(249, 115, 22, 0.10)',  // A-1, B-0: orange
      2: 'rgba(245, 158, 11, 0.08)',  // A-2, B-1, C-0: amber
      3: 'rgba(234, 179, 8, 0.07)',   // A-3, B-2, C-1, D-0: yellow
      4: 'rgba(132, 204, 22, 0.06)',  // B-3, C-2, D-1: lime
      5: 'rgba(34, 197, 94, 0.05)',   // C-3, D-2: green
      6: 'rgba(100, 116, 139, 0.04)', // D-3: slate
    };
    return colors[score] || colors[6];
  }

  getCellAccent(importance: ImportanceLevel, urgency: UrgencyLevel): string {
    const score = criticalityScore(importance, urgency);
    const colors: Record<number, string> = {
      0: '#ef4444',
      1: '#f97316',
      2: '#f59e0b',
      3: '#eab308',
      4: '#84cc16',
      5: '#22c55e',
      6: '#64748b',
    };
    return colors[score] || colors[6];
  }

  getImportanceColor(level: ImportanceLevel): string {
    const colors: Record<ImportanceLevel, string> = {
      A: '#ef4444',
      B: '#f97316',
      C: '#eab308',
      D: '#22c55e',
    };
    return colors[level];
  }

  getUrgencyColor(level: UrgencyLevel): string {
    const colors: Record<UrgencyLevel, string> = {
      0: '#ef4444',
      1: '#f97316',
      2: '#eab308',
      3: '#22c55e',
    };
    return colors[level];
  }

  /** CDK drag within a cell — update offset */
  onDragEnded(
    event: CdkDragEnd,
    task: Task,
    cellImp: ImportanceLevel,
    cellUrg: UrgencyLevel
  ): void {
    const element = event.source.element.nativeElement;
    const cellElement = element.closest('.matrix-cell') as HTMLElement;
    if (!cellElement) return;

    const cellRect = cellElement.getBoundingClientRect();
    const chipRect = element.getBoundingClientRect();

    // Calculate new position relative to cell
    let newX = chipRect.left - cellRect.left;
    let newY = chipRect.top - cellRect.top;

    // Clamp within cell bounds
    newX = Math.max(4, Math.min(newX, cellRect.width - chipRect.width - 4));
    newY = Math.max(4, Math.min(newY, cellRect.height - chipRect.height - 4));

    this.taskService.updateMatrixOffset(task.id, { x: newX, y: newY });

    // Reset the CDK drag transform since we use absolute positioning
    event.source.reset();
  }

  /** Native drag start for cross-cell drag */
  onNativeDragStart(event: DragEvent, task: Task): void {
    this.draggedTask = task;
    if (event.dataTransfer) {
      event.dataTransfer.setData('text/plain', task.id);
      event.dataTransfer.effectAllowed = 'move';
    }
  }

  onDragOver(event: DragEvent, imp: ImportanceLevel, urg: UrgencyLevel): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    const cell = (event.currentTarget as HTMLElement);
    cell.classList.add('drag-over');
  }

  onDragLeave(event: DragEvent): void {
    const cell = (event.currentTarget as HTMLElement);
    cell.classList.remove('drag-over');
  }

  onNativeDrop(event: DragEvent, imp: ImportanceLevel, urg: UrgencyLevel): void {
    event.preventDefault();
    const cell = (event.currentTarget as HTMLElement);
    cell.classList.remove('drag-over');

    if (this.draggedTask) {
      // Only move if the cell is different
      if (this.draggedTask.importance !== imp || this.draggedTask.urgency !== urg) {
        this.taskService.moveToCell(this.draggedTask.id, imp, urg);
      }
      this.draggedTask = null;
    }
  }
}
