import React from "react";
import { Check } from "lucide-react";

import "./FormStepper.css";

/**
 * FormStepper
 * Numbered progress indicator for multi-step modal forms.
 *
 * Props:
 * - steps: [{ label: string }]
 * - currentStep: 0-indexed number of the step currently shown
 * - color: "blue" | "purple" | "green"
 */
function FormStepper({ steps, currentStep, color = "blue" }) {
  return (
    <div className={`form-stepper ${color}`}>
      {steps.map((step, index) => {
        const state =
          index < currentStep ? "done" : index === currentStep ? "active" : "upcoming";

        return (
          <React.Fragment key={step.label}>
            <div className={`form-stepper-item ${state}`}>
              <div className="form-stepper-circle">
                {state === "done" ? <Check size={14} /> : index + 1}
              </div>
              <span>{step.label}</span>
            </div>

            {index < steps.length - 1 && (
              <div className={`form-stepper-line ${index < currentStep ? "done" : ""}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default FormStepper;