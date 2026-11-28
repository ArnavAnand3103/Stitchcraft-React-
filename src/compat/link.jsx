import React from "react";
import { Link as RouterLink } from "react-router-dom";

export default function Link({ href, to, children, className, ...props }) {
  const target = to || href || "#";
  return (
    <RouterLink to={target} className={className} {...props}>
      {children}
    </RouterLink>
  );
}
